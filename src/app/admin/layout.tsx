
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import {
  requirePageAuthentication,
} from "@/lib/auth/page-guard";

export const metadata: Metadata = {
  title: "Painel Administrativo | Tabacaria",
  robots: {
    index: false,
    follow: false,
  },
};

type AdminLayoutProps = {
  children: ReactNode;
};

async function ProtectedAdminLayout({
  children,
}: AdminLayoutProps) {
  await requirePageAuthentication();

  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}

function AdminLoading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center"
      role="status"
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"
          aria-hidden="true"
        />

        <p className="text-sm text-muted-foreground">
          Validando acesso...
        </p>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ProtectedAdminLayout>
        {children}
      </ProtectedAdminLayout>
    </Suspense>
  );
}
