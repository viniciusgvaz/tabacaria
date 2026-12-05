
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const { prisma } = await import("../../src/lib/prisma");

  try {
    const users = await prisma.user.findMany({
      select: {
        name: true,
        email: true,
        role: true,
        active: true,
        lastLoginAt: true,
      },
    });

    console.log("\n=== USUARIOS CADASTRADOS ===\n");

    console.table(users);

    console.log("Total de usuarios:", users.length);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(
    "Falha na consulta:",
    error instanceof Error ? error.name : "Erro desconhecido"
  );

  process.exitCode = 1;
});
