
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { UserRole } from "../src/generated/prisma/enums";

config({ path: ".env.local" });

async function main() {
  const supabaseId = process.argv[2];
  const name = process.argv[3];

  if (!supabaseId || !name?.trim()) {
    throw new Error(
      "Informe o UID do Supabase e o nome do administrador."
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Credenciais do Supabase ausentes.");
  }

  const supabase = createClient(url, secretKey, {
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

  const { prisma } = await import("../src/lib/prisma");

  try {
    const admin = await prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({
        where: { supabaseId },
      });

      if (existing) {
        if (
          existing.role !== UserRole.ADMIN ||
          !existing.active
        ) {
          throw new Error(
            "Usuario existente sem permissao administrativa ativa."
          );
        }

        return existing;
      }

      const totalUsers = await tx.user.count();

      if (totalUsers > 0) {
        throw new Error(
          "A criacao inicial exige uma tabela de usuarios vazia."
        );
      }

      return tx.user.create({
        data: {
          supabaseId: data.user.id,
          email: data.user.email!.toLowerCase(),
          name: name.trim(),
          role: UserRole.ADMIN,
          active: true,
        },
      });
    });

    console.log("Administrador vinculado com sucesso!");
    console.log("ID interno:", admin.id);
    console.log("Permissao:", admin.role);
    console.log("Ativo:", admin.active);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha:", error.message);
  process.exitCode = 1;
});
