
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Acesso negado | Tabacaria",
  description: "Voce nao possui permissao para acessar este recurso.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
            <ShieldAlert
              className="h-10 w-10 text-destructive"
              aria-hidden="true"
            />
          </div>

          <p className="text-sm font-semibold text-destructive">
            ERRO 403
          </p>

          <CardTitle className="text-2xl">
            Acesso negado
          </CardTitle>

          <CardDescription>
            Você não possui permissão para acessar
            este recurso.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">
            Caso acredite que deveria ter acesso a esta
            funcionalidade, entre em contato com o
            administrador do sistema.
          </p>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button asChild className="w-full">
            <Link href="/admin">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar ao painel
            </Link>
          </Button>

          <p className="text-xs text-muted-foreground">
            Tabacaria — Controle de acesso
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
