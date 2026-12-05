
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const supabaseId = process.argv[2];
  const status = process.argv[3];

  if (!supabaseId) {
    throw new Error("Informe o UID do funcionario.");
  }

  if (status !== "true" && status !== "false") {
    throw new Error("Informe true ou false.");
  }

  const { prisma } = await import("../../src/lib/prisma");

  try {
    const result = await prisma.user.updateMany({
      where: {
        supabaseId,
        role: "EMPLOYEE",
        name: "Funcionario Teste",
      },
      data: {
        active: status === "true",
      },
    });

    if (result.count !== 1) {
      throw new Error(
        "Funcionario de teste nao encontrado."
      );
    }

    console.log("Status atualizado com sucesso!");
    console.log("Ativo:", status === "true");
    console.log("Conta ADMIN preservada.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(
    error instanceof Error
      ? error.message
      : "Erro desconhecido."
  );

  process.exitCode = 1;
});
