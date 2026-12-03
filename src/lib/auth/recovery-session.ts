
import "server-only";

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import { cookies } from "next/headers";

const COOKIE_NAME = "tabacaria-password-recovery";
const MAX_AGE = 15 * 60;

function sign(value: string): string {
  const secret = process.env.APP_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("APP_SECRET invalida.");
  }

  return createHmac("sha256", secret)
    .update(value)
    .digest("hex");
}

export async function createRecoverySession(
  userId: string,
  sessionId: string
) {
  const expiresAt = Date.now() + MAX_AGE * 1000;

  const payload = Buffer.from(
    JSON.stringify({
      userId,
      sessionId,
      expiresAt,
    })
  ).toString("base64url");

  const signature = sign(payload);
  const cookieStore = await cookies();

  cookieStore.set(
    COOKIE_NAME,
    `${payload}.${signature}`,
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/auth",
      maxAge: MAX_AGE,
    }
  );
}

export async function hasValidRecoverySession(
  userId: string,
  sessionId: string
): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return false;
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 2) {
      return false;
    }

    const [payload, signature] = parts;

    if (!/^[a-f0-9]{64}$/.test(signature)) {
      return false;
    }

    const expected = sign(payload);

    const validSignature = timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expected, "hex")
    );

    if (!validSignature) {
      return false;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return (
      data.userId === userId &&
      data.sessionId === sessionId &&
      typeof data.expiresAt === "number" &&
      data.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export async function clearRecoverySession() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    path: "/auth",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
}
