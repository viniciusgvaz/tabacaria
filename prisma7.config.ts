
import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";
import { resolve } from "node:path";
import { existsSync } from "node:fs";

import {
  isTestDatabaseMode,
  validateDatabaseUrl,
} from "./src/lib/database-config";

const testMode = isTestDatabaseMode();

if (testMode) {
  const result = config({
    path: ".env.test",
    override: true,
  });

  if (
    result.error ||
    !result.parsed?.DATABASE_URL
  ) {
    throw new Error(
      "DATABASE_URL ausente no arquivo .env.test."
    );
  }
} else {
  config({
    path: ".env.local",
  });
}

const databaseUrl = validateDatabaseUrl(
  env("DATABASE_URL"),
  testMode
);

if (!testMode) {
  const certificatePath = resolve(
    "certs",
    "mysql-ca.pem"
  );

  if (!existsSync(certificatePath)) {
    throw new Error(
      "Certificado CA do MySQL nao encontrado."
    );
  }

  databaseUrl.searchParams.set(
    "sslcert",
    certificatePath.replace(/\\/g, "/")
  );

  databaseUrl.searchParams.set(
    "sslaccept",
    "strict"
  );
}

databaseUrl.searchParams.set(
  "connect_timeout",
  "15"
);

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },

  datasource: {
    url: databaseUrl.toString(),
  },
});
