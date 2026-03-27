"use client";

import { useEffect } from "react";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, authAvailable } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [loading, router, user]);

  if (!authAvailable) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09020a] px-6">
        <div className="max-w-md rounded-3xl border border-amber-400/20 bg-amber-400/10 p-8 text-center text-amber-100">
          <ShieldAlert className="mx-auto mb-4 size-10" />
          <h1 className="text-xl font-semibold">Firebase configuration required</h1>
          <p className="mt-3 text-sm leading-6 text-amber-50/80">
            Add the required environment variables to enable authentication and
            Firestore access.
          </p>
        </div>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09020a]">
        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/70">
          <LoaderCircle className="size-4 animate-spin" />
          Preparing your workspace
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
