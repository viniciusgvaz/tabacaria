
import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Store } from "lucide-react";

import {
  ResetPasswordForm,
} from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Redefinir senha | Tabacaria",
  robots: {
    index: false,
    follow: false,
  },
};

async function ResetPasswordContent() {
  const cookieStore = await cookies();

  const recoveryCookie = cookieStore.get(
    "tabacaria-password-recovery"
  );

  if (!recoveryCookie?.value) {
    redirect("/auth/forgot-password?error=invalid_link");
  }

  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <main
      className="relative flex min-h-dvh flex-col
      items-center justify-center overflow-hidden
      bg-background px-4 py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute
        left-1/2 top-0 h-96 w-96 -translate-x-1/2
        rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-8">
        <header className="flex flex-col items-center gap-3">
          <div
            className="flex h-14 w-14 items-center
            justify-center rounded-2xl border bg-card"
          >
            <Store className="h-7 w-7" />
          </div>

          <h1 className="text-2xl font-bold tracking-widest">
            TABACARIA
          </h1>

          <p className="text-sm text-muted-foreground">
            Painel administrativo
          </p>
        </header>

        <Suspense fallback={<p>Validando recuperação...</p>}>
          <ResetPasswordContent />
        </Suspense>

        <footer className="text-center text-xs text-muted-foreground">
          Tabacaria · Área administrativa
        </footer>
      </div>
    </main>
  );
}
