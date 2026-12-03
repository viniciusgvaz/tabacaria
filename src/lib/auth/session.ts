
import "server-only";

import { createClient } from "../supabase/server";
import { prisma } from "../prisma";
import type { UserRole } from "../../generated/prisma/enums";

export interface AuthenticatedUser {
  id: string;
  supabaseId: string;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
}

export async function getAuthenticatedUser(): Promise<
  AuthenticatedUser | null
> {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email_confirmed_at) {
    return null;
  }

  const internalUser = await prisma.user.findUnique({
    where: {
      supabaseId: user.id,
    },
    select: {
      id: true,
      supabaseId: true,
      email: true,
      name: true,
      role: true,
      active: true,
    },
  });

  if (!internalUser || !internalUser.active) {
    return null;
  }

  return internalUser;
}

export async function isAuthenticated(): Promise<boolean> {
  const user = await getAuthenticatedUser();

  return user !== null;
}
