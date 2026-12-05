alter table public.blood_donors
  add column if not exists age integer
  check (age between 19 and 120);

alter table public.volunteers
  add column if not exists age integer
  check (age between 19 and 120);
