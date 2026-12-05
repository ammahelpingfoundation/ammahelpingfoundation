import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/app/login/login-form";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Amma Helping Foundation to request blood or register as a donor.",
};

const errorMessages: Record<string, string> = {
  oauth: "Google sign-in could not be completed. Please try again.",
  link: "That magic link is invalid or has expired. Request a new one.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; intent?: string }>;
}) {
  const params = await searchParams;
  const next =
    params.next ?? (params.intent === "donor" ? "/dashboard/donor" : "/dashboard");
  const initialError = params.error ? errorMessages[params.error] : undefined;

  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-950 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.35),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(250,247,240,0.12),transparent_40%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-100 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to site
          </Link>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-300">
              {SITE.shortName}
            </p>
            <h1 className="mt-3 max-w-md text-4xl font-bold leading-tight">
              Help reaches the right people, privately.
            </h1>
            <p className="mt-4 max-w-md text-brand-100">
              Sign in to request blood, join the donor registry or volunteer.
              Your contact details are only visible to you and our admins.
            </p>
          </div>
          <p className="text-xs text-brand-300">
            {SITE.name} · Volunteer-run nonprofit
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-14 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-800 lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" /> Back to site
          </Link>
          <h2 className="text-3xl font-bold text-zinc-900">Welcome to AHF</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Continue with Google, or get a one-time magic link by email. No
            password needed.
          </p>

          <LoginForm next={next} initialError={initialError} />
        </div>
      </div>
    </div>
  );
}
