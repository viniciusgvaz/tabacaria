
export function isTestDatabaseMode(): boolean {
  const mode = process.env.DATABASE_MODE;

  if (
    mode !== undefined &&
    mode !== "development" &&
    mode !== "test"
  ) {
    throw new Error("DATABASE_MODE invalido.");
  }

  if (
    mode === "test" &&
    process.env.NODE_ENV === "production"
  ) {
    throw new Error(
      "Modo de banco de testes proibido em producao."
    );
  }

  return mode === "test";
}

export function validateDatabaseUrl(
  databaseUrl: string,
  testMode: boolean
): URL {
  const url = new URL(databaseUrl);

  if (url.protocol !== "mysql:") {
    throw new Error(
      "Protocolo de banco de dados invalido."
    );
  }

  if (testMode) {
    if (
      url.hostname !== "127.0.0.1" ||
      url.port !== "3307" ||
      url.pathname !== "/tabacaria_test" ||
      url.username !== "tabacaria_test" ||
      url.search !== "" ||
      url.hash !== ""
    ) {
      throw new Error(
        "Banco de testes invalido. Operacao bloqueada."
      );
    }
  }

  return url;
}