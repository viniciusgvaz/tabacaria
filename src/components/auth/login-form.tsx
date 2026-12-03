
"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSearchParams } from "next/navigation";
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
  loginAction,
  type LoginState,
} from "@/modules/users/actions/login.action";

const initialState: LoginState = {
  success: false,
  message: "",
  fieldErrors: {},
};

export function LoginForm() {

    const searchParams = useSearchParams();

const passwordResetSuccess =
  searchParams.get("reset") === "success";
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] =
  useActionState<LoginState, FormData>(
    loginAction,
    initialState
  );

  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Bem-vindo de volta
        </CardTitle>

        <CardDescription>
          Informe suas credenciais para acessar o painel.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-5">
            {passwordResetSuccess && !state.message && (
  <Alert className="border-green-500/40 bg-green-500/5">
    <CheckCircle2 className="h-4 w-4 text-green-600" />

    <AlertDescription className="text-green-600">
      Senha redefinida com sucesso!
      Entre utilizando sua nova senha.
    </AlertDescription>
  </Alert>
)}
          {state.message && !state.success && (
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
                autoComplete="username"
                maxLength={255}
                required
                disabled={isPending}
                aria-invalid={!!state.fieldErrors?.email}
                className="h-11 pl-10"
              />
            </div>

            {state.fieldErrors?.email?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>

            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 h-4 w-4
                -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />

              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                maxLength={1024}
                required
                disabled={isPending}
                aria-invalid={!!state.fieldErrors?.password}
                className="h-11 pl-10 pr-11"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isPending}
                aria-label={
                  showPassword
                    ? "Ocultar senha"
                    : "Mostrar senha"
                }
                className="absolute right-3 top-1/2
                -translate-y-1/2 text-muted-foreground
                hover:text-foreground"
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

          <div className="text-right">
  <Link
    href="/auth/forgot-password"
    className="text-sm text-muted-foreground
    transition-colors hover:text-foreground
    hover:underline"
  >
    Esqueceu sua senha?
  </Link>
</div>

          <Button
            type="submit"
            className="h-11 w-full"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Autenticando...
              </>
            ) : (
              "Entrar no painel"
            )}
          </Button>

          <div
            className="flex items-center justify-center gap-2
            border-t pt-5 text-xs text-muted-foreground"
          >
            <ShieldCheck className="h-4 w-4" />
            Acesso restrito a usuários autorizados
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
