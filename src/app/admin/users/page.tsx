import { Search, Users } from "lucide-react";
import { UserRoleAction } from "@/components/admin/user-role-action";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "Users and roles" };

type UserProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "user" | "admin";
  created_at: string;
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { user: currentUser } = await requireAdmin();
  const params = await searchParams;
  const search = (params.q ?? "")
    .replace(/[^\p{L}\p{N}@._+\- ]/gu, "")
    .trim()
    .slice(0, 100);
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("id, email, full_name, role, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (search) {
    const filterValue = search.replaceAll(",", " ");
    query = query.or(
      `email.ilike.%${filterValue}%,full_name.ilike.%${filterValue}%`,
    );
  }

  const { data, error } = await query;
  const users = (data ?? []) as UserProfile[];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Admin only
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Users &amp; roles</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Review registered accounts and grant or revoke administrator access.
          Admin access includes access to private donor, volunteer, and request
          information. Your own access and the last administrator cannot be
          revoked.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3">
          <Users className="h-4 w-4 text-brand-400" />
          <span className="text-sm font-semibold text-white">
            {users.length}
          </span>
          <span className="text-sm text-zinc-400">
            {search ? "matching accounts" : "accounts shown"}
          </span>
        </div>
        <form
          action="/admin/users"
          className="flex min-w-0 flex-1 flex-wrap gap-2 sm:min-w-80"
        >
          <label className="sr-only" htmlFor="user-search">
            Search by name or email
          </label>
          <input
            id="user-search"
            name="q"
            type="search"
            defaultValue={search}
            placeholder="Search name or email"
            className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-brand-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-brand-950 hover:bg-brand-400"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </form>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          Could not load user profiles. Please refresh and try again.
        </p>
      ) : users.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-zinc-900 px-6 py-10 text-center text-sm text-zinc-400">
          {search ? "No accounts match your search." : "No user accounts found."}
        </p>
      ) : (
        <ul className="divide-y divide-white/10 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {user.full_name || "Unnamed user"}
                </p>
                <p className="truncate text-sm text-zinc-400">
                  {user.email || "No email on profile"}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Account ID: <span className="font-mono">{user.id}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                <span
                  className={
                    user.role === "admin"
                      ? "rounded-full bg-brand-400/15 px-3 py-1 text-xs font-semibold text-brand-300"
                      : "rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-300"
                  }
                >
                  {user.role === "admin" ? "Admin" : "User"}
                </span>
                <UserRoleAction
                  userId={user.id}
                  userLabel={user.full_name || user.email || "this account"}
                  role={user.role}
                  isCurrentUser={user.id === currentUser.id}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {users.length === 500 ? (
        <p className="text-xs text-zinc-500">
          Showing the latest 500 matching accounts. Refine your search to find
          older accounts.
        </p>
      ) : null}
    </div>
  );
}
