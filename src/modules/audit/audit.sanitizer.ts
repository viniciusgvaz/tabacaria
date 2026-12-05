
import type {
  AuditChanges,
  AuditValue,
} from "./audit.types";

const REDACTED = "[REDACTED]";
const MAX_DEPTH = 10;
const MAX_ARRAY_ITEMS = 100;
const MAX_OBJECT_FIELDS = 100;
const MAX_STRING_LENGTH = 2000;

const SENSITIVE_FIELDS = [
  "password",
  "passwd",
  "senha",
  "token",
  "secret",
  "authorization",
  "apikey",
  "privatekey",
  "cookie",
  "credential",
  "databaseurl",
  "connectionstring",
  "creditcard",
  "cardnumber",
  "cvv",
  "cpf",
  "cnpj",
  "email",
  "phone",
  "telefone",
  "address",
  "endereco",
  "otp",
  "sessionid",
];

function normalizeKey(key: string): string {
  return key
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function isSensitiveField(key: string): boolean {
  const normalized = normalizeKey(key);

  return SENSITIVE_FIELDS.some((field) =>
    normalized.includes(field)
  );
}

function sanitizeValue(
  value: AuditValue,
  depth: number
): AuditValue {
  if (depth > MAX_DEPTH) {
    return "[MAX_DEPTH_REACHED]";
  }

  if (value === null) {
    return null;
  }

  if (typeof value === "string") {
    return value.slice(0, MAX_STRING_LENGTH);
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .slice(0, MAX_ARRAY_ITEMS)
      .map((item) =>
        sanitizeValue(item, depth + 1)
      );
  }

  if (typeof value === "object") {
    return sanitizeObject(value, depth + 1);
  }

  return REDACTED;
}

function sanitizeObject(
  object: AuditChanges,
  depth: number
): AuditChanges {
  const result: AuditChanges = Object.create(null);

  for (const [key, value] of Object.entries(object)
    .slice(0, MAX_OBJECT_FIELDS)) {

    if (
      key === "__proto__" ||
      key === "constructor" ||
      key === "prototype"
    ) {
      continue;
    }

    if (isSensitiveField(key)) {
      result[key] = REDACTED;
      continue;
    }

    result[key] = sanitizeValue(value, depth);
  }

  return result;
}

export function sanitizeAuditChanges(
  changes: AuditChanges
): AuditChanges {
  return sanitizeObject(changes, 0);
}
