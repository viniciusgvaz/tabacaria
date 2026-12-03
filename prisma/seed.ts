
import { config } from "dotenv";
import { PaymentMethodCode } from "../src/generated/prisma/enums";

config({ path: ".env.local" });

async function main() {
  const { prisma } = await import("../src/lib/prisma");

  console.log("Iniciando seed do banco de dados...");

  try {
    await prisma.$transaction(async (tx) => {
      // Configuracoes iniciais da loja
      await tx.storeSettings.upsert({
        where: {
          id: 1,
        },
        update: {},
        create: {
          id: 1,
          name: "Tabacaria",
          timezone: "America/Sao_Paulo",
          paused: true,
          pauseReason: "Loja em configuracao inicial.",
          reservationMinutes: 30,
        },
      });

      // Formas de pagamento
      const paymentMethods = [
        {
          code: PaymentMethodCode.PIX,
          sortOrder: 1,
        },
        {
          code: PaymentMethodCode.CREDIT_CARD,
          sortOrder: 2,
        },
        {
          code: PaymentMethodCode.DEBIT_CARD,
          sortOrder: 3,
        },
        {
          code: PaymentMethodCode.CASH,
          sortOrder: 4,
        },
      ];

      for (const method of paymentMethods) {
        await tx.paymentMethod.upsert({
          where: {
            code: method.code,
          },
          update: {},
          create: {
            code: method.code,
            sortOrder: method.sortOrder,
            active: true,
          },
        });
      }
    });

    console.log("Configuracoes da loja verificadas.");
    console.log("Formas de pagamento verificadas.");
    console.log("Seed concluido com sucesso!");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha no seed:", error.code ?? error.name);
  process.exitCode = 1;
});
