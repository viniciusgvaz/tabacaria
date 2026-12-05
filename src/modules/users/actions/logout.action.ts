
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";

import { safeCreateAuditLog } from "@/modules/audit/audit.service";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "@/modules/audit/audit.types";

export async function logoutAction(): Promise<void> {
  let user: Awaited<
    ReturnType<typeof getAuthenticatedUser>
  > = null;

  try {
    user = await getAuthenticatedUser();
  } catch {
    // Uma falha na identificacao do usuario
    // nao deve impedir a tentativa de logout.
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (user) {
    await safeCreateAuditLog({
      actorId: user.id,
      action: AUDIT_ACTIONS.AUTH_LOGOUT,
      entityType: AUDIT_ENTITIES.AUTH,
      entityId: user.id,
      changes: {
        role: user.role,
        scope: "LOCAL",
        status: error ? "FAILED" : "SUCCESS",
      },
    });
  }

  if (error) {
    throw new Error(
      "Nao foi possivel encerrar a sessao."
    );
  }

  redirect("/auth/login");
}
