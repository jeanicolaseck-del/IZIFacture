"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Topbar } from "@/components/layout/Topbar";
import type { Company } from "@/types";

export function AppShell({
  company,
  children,
}: {
  company: Company;
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface-muted print:min-h-0 print:bg-surface">
      <Sidebar company={company} />
      <MobileNav
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        company={company}
      />

      <div className="flex min-h-screen flex-col lg:pl-64 print:min-h-0 print:pl-0">
        <Topbar
          company={company}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
          <div className="mx-auto max-w-7xl print:max-w-none">{children}</div>
        </main>
      </div>
    </div>
  );
}
