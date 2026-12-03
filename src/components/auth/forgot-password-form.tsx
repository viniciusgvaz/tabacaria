
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";


import {
  Mail,
  KeyRound,
  Loader2,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";

import {
  forgotPasswordAction,
  type ForgotPasswordState,
} from "@/modules/users/actions/forgot-password.action";

const initialState: ForgotPasswordState = {
  success: false,
  message: "",
  fieldErrors: {},
};

export function ForgotPasswordForm() {
  const searchParams = useSearchParams();

  const invalidLink =
    searchParams.get("error") === "invalid_link";

  const [state, formAction, isPending] =
    useActionState<ForgotPasswordState, FormData>(
      forgotPasswordAction,
      initialState
    );

  
  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="space-y-3 text-center">
        <div
          className="mx-auto flex h-12 w-12
          items-center justify-center rounded-full
          bg-primary/10"
        >
          <KeyRound className="h-6 w-6" />
        </div>

        <CardTitle className="text-2xl font-semibold">
          Esqueceu sua senha?
        </CardTitle>

        <CardDescription>
          Informe seu e-mail para receber um link
          de recuperação de senha.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {invalidLink && !state.success && (
  <Alert variant="destructive" role="alert">
    <AlertCircle className="h-4 w-4" />

    <AlertDescription>
      O link de recuperação é inválido ou expirou.
      Solicite um novo link para continuar.
    </AlertDescription>
  </Alert>
)}
        {state.success ? (
          <Alert role="status">
            <CheckCircle2 className="h-4 w-4" />

            <AlertDescription>
              {state.message}
            </AlertDescription>
          </Alert>
        ) : (
          <form action={formAction} className="space-y-5">
            {state.message && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="h-4 w-4" />

                <AlertDescription>
                  {state.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>

              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 h-4 w-4
                  -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />

                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="admin@exemplo.com"
                  autoComplete="email"
                  maxLength={255}
                  required
                  disabled={isPending}
                  aria-invalid={!!state.fieldErrors?.email}
                  className="h-11 pl-10"
                />
              </div>

              {state.fieldErrors?.email?.map((error) => (
                <p
                  key={error}
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              ))}
            </div>

            <Button
              type="submit"
              className="h-11 w-full"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                "Enviar link de recuperação"
              )}
            </Button>
          </form>
        )}

        <div className="border-t pt-5 text-center">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2
            text-sm text-muted-foreground
            transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
