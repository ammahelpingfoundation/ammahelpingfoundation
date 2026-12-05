-- Serialize role changes and prevent demoting the last administrator.
-- The RPC verifies the active authenticated administrator; the trigger keeps
-- the same safety check for any authenticated profile-role update.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_count integer;
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Only admins can change profile roles';
  end if;

  if old.role = 'admin' and new.role = 'user' then
    perform pg_advisory_xact_lock(917304, 1);

    select count(*) into admin_count
    from public.profiles
    where role = 'admin';

    if admin_count <= 1 then
      raise exception 'The last administrator cannot be demoted';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.set_profile_role(
  target_profile_id uuid,
  new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_exists boolean;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only admins can change profile roles'
      using errcode = '42501';
  end if;

  if target_profile_id = auth.uid() and new_role <> 'admin' then
    raise exception 'You cannot remove your own administrator access';
  end if;

  perform pg_advisory_xact_lock(917304, 1);

  select exists (
    select 1 from public.profiles where id = target_profile_id
  ) into target_exists;

  if not target_exists then
    raise exception 'User profile not found';
  end if;

  update public.profiles
  set role = new_role
  where id = target_profile_id;
end;
$$;

revoke all on function public.set_profile_role(uuid, public.user_role) from public;
revoke all on function public.set_profile_role(uuid, public.user_role) from anon;
grant execute on function public.set_profile_role(uuid, public.user_role)
  to authenticated;
