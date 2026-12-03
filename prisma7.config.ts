
import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";
import { resolve } from "node:path";
import { existsSync } from "node:fs";

config({ path: ".env.local" });

const databaseUrl = new URL(env("DATABASE_URL"));

const certificatePath = resolve(
  "certs",
  "mysql-ca.pem"
);

if (!existsSync(certificatePath)) {
  throw new Error("Certificado CA do MySQL nao encontrado.");
}

databaseUrl.searchParams.set(
  "sslcert",
  certificatePath.replace(/\\/g, "/")
);

databaseUrl.searchParams.set("sslaccept", "strict");
databaseUrl.searchParams.set("connect_timeout", "15");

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
