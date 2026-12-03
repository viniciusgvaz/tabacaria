
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { getAuthenticatedUser } from "@/lib/auth/session";
import { LogoutButton } from "@/components/auth/logout-button";

async function AdminContent() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <main className="min-h-dvh bg-background">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-bold">
            Tabacaria
          </h1>

          <p className="text-sm text-muted-foreground">
            Painel administrativo
          </p>
        </div>

        <LogoutButton />
      </header>

      <section className="mx-auto max-w-5xl space-y-6 p-6">
        <div>
          <h2 className="text-3xl font-bold">
            Bem-vindo, {user.name}
          </h2>

          <p className="text-muted-foreground">
            Sua sessão foi autenticada com sucesso.
          </p>
        </div>

        <div className="space-y-4 rounded-xl border bg-card p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-green-500" />

            <h3 className="font-semibold">
              Sessão autenticada
            </h3>
          </div>

          <div className="space-y-2 text-sm">
            <p>Nome: {user.name}</p>
            <p>E-mail: {user.email}</p>
            <p>Permissão: {user.role}</p>
            <p>Status: Ativo</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-6">Carregando...</p>}>
      <AdminContent />
    </Suspense>
  );
}
