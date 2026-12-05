"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";

export function SignOutButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const setSession = useAuthStore((state) => state.setSession);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);

    const { error } = await getSupabaseBrowserClient().auth.signOut();
    if (error) {
      setSigningOut(false);
      toast.error("Could not sign out. Please try again.");
      return;
    }

    // Clear client auth immediately and reload with the cleared server cookies.
    setSession(null);
    window.location.replace("/");
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      className={className}
    >
      {children}
    </button>
  );
}
