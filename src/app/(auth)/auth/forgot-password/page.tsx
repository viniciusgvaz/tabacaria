
import type { Metadata } from "next";
import { Store } from "lucide-react";
import { Suspense } from "react";
import {
  ForgotPasswordForm,
} from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Recuperar senha | Tabacaria",
  description: "Recuperação de senha administrativa.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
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
            justify-center rounded-2xl border
            bg-card shadow-sm"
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

        <Suspense fallback={<p>Carregando formulário...</p>}>
  <ForgotPasswordForm />
</Suspense>

        <footer className="text-center text-xs text-muted-foreground">
          Tabacaria · Área administrativa
        </footer>
      </div>
    </main>
  );
}
