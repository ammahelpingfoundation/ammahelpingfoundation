"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { isSupabaseConfigured } from "@/lib/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";

function AuthListener() {
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      useAuthStore.getState().setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    let cancelled = false;

    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) useAuthStore.getState().setSession(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      useAuthStore.getState().setSession(session);
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthListener />
      {children}
      <Toaster
        position="top-center"
        richColors
        closeButton
        duration={4500}
        visibleToasts={4}
        toastOptions={{
          classNames: {
            toast: "rounded-2xl shadow-lg",
            title: "font-semibold",
            description: "text-sm",
          },
        }}
      />
    </QueryClientProvider>
  );
}
