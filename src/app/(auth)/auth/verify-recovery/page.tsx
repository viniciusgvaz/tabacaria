
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Confirmar recuperação | Tabacaria",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "strict-origin",
};

type PageProps = {
  searchParams: Promise<{
    token_hash?: string | string[];
    type?: string | string[];
  }>;
};

async function VerifyRecoveryContent({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  if (
    typeof params.token_hash !== "string" ||
    !params.token_hash ||
    params.type !== "recovery"
  ) {
    redirect("/auth/forgot-password?error=invalid_link");
  }

  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="space-y-3 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <ShieldCheck className="h-7 w-7" />
        </div>

        <CardTitle className="text-2xl">
          Confirmar recuperação
        </CardTitle>

        <CardDescription>
          Confirme que deseja continuar com a
          redefinição da sua senha administrativa.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <form method="POST" action="/auth/confirm">
          <input
            type="hidden"
            name="token_hash"
            value={params.token_hash}
          />

          <input
            type="hidden"
            name="type"
            value="recovery"
          />

          <Button type="submit" className="h-11 w-full">
            Continuar recuperação
          </Button>
        </form>

        <div className="border-t pt-5 text-center">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2
            text-sm text-muted-foreground
            hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyRecoveryPage(
  props: PageProps
) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Suspense fallback={<p>Validando link...</p>}>
        <VerifyRecoveryContent {...props} />
      </Suspense>
    </main>
  );
}
