
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const supabaseId = process.argv[2];

  if (!supabaseId) {
    throw new Error("Informe o UID do funcionario.");
  }

  const { createClient } = await import(
    "@supabase/supabase-js"
  );

  const { prisma } = await import("../src/lib/prisma");

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_SECRET_KEY;

    if (!url || !secret) {
      throw new Error("Supabase nao configurado.");
    }

    const supabase = createClient(url, secret, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    const { data, error } =
      await supabase.auth.admin.getUserById(supabaseId);

    if (error || !data.user) {
      throw new Error("Usuario nao encontrado no Supabase.");
    }

    if (!data.user.email || !data.user.email_confirmed_at) {
      throw new Error("Usuario sem e-mail confirmado.");
    }

    const email = data.user.email.trim().toLowerCase();

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { supabaseId },
          { email },
        ],
      },
    });

    if (existingUser) {
      throw new Error("Usuario ja cadastrado no MySQL.");
    }

    const employee = await prisma.user.create({
      data: {
        supabaseId,
        email,
        name: "Funcionario Teste",
        role: "EMPLOYEE",
        active: true,
      },
      select: {
        id: true,
        name: true,
        role: true,
        active: true,
      },
    });

    console.log("Funcionario cadastrado com sucesso!");
    console.table(employee);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Erro desconhecido."
  );

  process.exitCode = 1;
});