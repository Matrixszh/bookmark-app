"use client";

import { Toaster } from "sonner";
import { AuthProvider } from "@/components/auth-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        richColors
        theme="dark"
        toastOptions={{
          style: {
            background: "rgba(20, 7, 19, 0.92)",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.08)",
          },
        }}
      />
    </AuthProvider>
  );
}
