
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowLeft,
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
  resetPasswordAction,
  type ResetPasswordState,
} from "@/modules/users/actions/reset-password.action";

const initialState: ResetPasswordState = {
  success: false,
  message: "",
  fieldErrors: {},
};

export function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] =
    useActionState<ResetPasswordState, FormData>(
      resetPasswordAction,
      initialState
    );

  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="space-y-3 text-center">
        <div
          className="mx-auto flex h-12 w-12 items-center
          justify-center rounded-full bg-primary/10"
        >
          <KeyRound className="h-6 w-6" />
        </div>

        <CardTitle className="text-2xl font-semibold">
          Defina sua nova senha
        </CardTitle>

        <CardDescription>
          Escolha uma senha segura para acessar o painel.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-5">
          {state.message && !state.success && (
            <Alert variant="destructive" role="alert">
              <AlertCircle className="h-4 w-4" />

              <AlertDescription>
                {state.message}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="password">
              Nova senha
            </Label>

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Digite sua nova senha"
                required
                minLength={12}
                maxLength={72}
                disabled={isPending}
                aria-invalid={!!state.fieldErrors?.password}
                className="h-11 pr-11"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isPending}
                aria-label={
                  showPassword
                    ? "Ocultar senhas"
                    : "Mostrar senhas"
                }
                className="absolute right-3 top-1/2
                -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {state.fieldErrors?.password?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">
              Confirmar nova senha
            </Label>

            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repita sua nova senha"
              required
              maxLength={72}
              disabled={isPending}
              aria-invalid={
                !!state.fieldErrors?.confirmPassword
              }
              className="h-11"
            />

            {state.fieldErrors?.confirmPassword?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            Utilize pelo menos 12 caracteres e uma senha
            que não seja utilizada em outros serviços.
          </p>

          <Button
            type="submit"
            disabled={isPending}
            className="h-11 w-full"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redefinindo...
              </>
            ) : (
              "Redefinir senha"
            )}
          </Button>

          <div className="border-t pt-5 text-center">
            <Link
              href="/auth/forgot-password"
              className="inline-flex items-center gap-2
              text-sm text-muted-foreground
              hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Solicitar novo link
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
