import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();

if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in the environment.",
  );
  process.exit(1);
}

if (!adminEmail) {
  console.error("Missing ADMIN_EMAIL. Set it in .env.local (not committed).");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: profile, error } = await supabase
  .from("profiles")
  .select("id, email, role")
  .eq("email", adminEmail)
  .maybeSingle();

if (error) {
  console.error("Could not look up the profile:", error.message);
  process.exit(1);
}

if (!profile) {
  console.error(
    `No profile found for ${adminEmail}. Sign in once with that email (magic link) and re-run this script.`,
  );
  process.exit(1);
}

if (profile.role === "admin") {
  console.log(`${adminEmail} is already an admin.`);
  process.exit(0);
}

const { error: updateError } = await supabase
  .from("profiles")
  .update({ role: "admin" })
  .eq("id", profile.id);

if (updateError) {
  console.error("Could not promote the profile:", updateError.message);
  process.exit(1);
}

console.log(`${adminEmail} is now an admin.`);
