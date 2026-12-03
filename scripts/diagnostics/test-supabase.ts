
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !publishableKey || !secretKey) {
    throw new Error("Variaveis do Supabase incompletas.");
  }

  console.log("Variaveis de ambiente: OK");

  const options = {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  };

  const supabaseAdmin = createClient(
    url,
    secretKey,
    options
  );

  const { data, error } =
    await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });

  if (error) {
    throw new Error(
      `API administrativa: ${error.code ?? error.status}`
    );
  }

  console.log("Supabase Auth Admin: OK");

  const supabase = createClient(
    url,
    publishableKey,
    options
  );

  const { error: publicError } =
    await supabase.auth.signInWithPassword({
      email: "validation-test@example.invalid",
      password: "TemporaryValidationPassword123!",
    });

  if (publicError?.code !== "invalid_credentials") {
    throw new Error(
      `Resposta inesperada da API publica: ${
        publicError?.code ?? publicError?.status ?? "sem erro"
      }`
    );
  }

  console.log("Publishable Key: OK");
  console.log("Secret Key: OK");
  console.log("API de autenticacao: OK");
  console.log(
    "Usuarios encontrados na consulta:",
    data.users.length
  );

  console.log("\nSUPABASE VALIDADO COM SUCESSO!");
}

main().catch((error) => {
  console.error("Falha na validacao:", error.message);
  process.exitCode = 1;
});
