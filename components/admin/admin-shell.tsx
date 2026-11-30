import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { signOut } from "@/app/(staff)/sign-in/actions";
import { Button } from "@/components/ui/button";
import { canEditJobs, canManageInvoices, isStaff } from "@/lib/auth/guard";
import type { SessionUser } from "@/lib/auth/session";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

export type AdminPage = "dispatch" | "overview" | "create" | "invoices";

function navItems(user: SessionUser) {
  const items: { page: AdminPage; href: string; label: string }[] = [];
  if (isStaff(user)) items.push({ page: "dispatch", href: "/dispatch", label: "Live jobs" });
  items.push({
    page: "overview",
    href: "/business/overview",
    label: isStaff(user) ? "Business jobs" : "Overview",
  });
  if (canEditJobs(user)) items.push({ page: "create", href: "/business/jobs/new", label: "Create job" });
  if (canManageInvoices(user) || (!isStaff(user) && user.role === "admin")) {
    items.push({ page: "invoices", href: "/business/invoices", label: "Invoices" });
  }
  return items;
}

/** Dark navigation shared by the staff and business screens. */
export function AdminShell({
  user,
  page,
  title,
  actions,
  children,
}: {
  user: SessionUser;
  page: AdminPage;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 bg-ink text-ink-foreground">
        <div className="mx-auto flex min-h-16 max-w-[110rem] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 sm:px-6">
          <Link href={isStaff(user) ? "/dispatch" : "/business/overview"} className="shrink-0 rounded-md">
            <Image src="/logo.png" alt={business.name} width={2172} height={724} sizes="120px" className="h-9 w-auto" />
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-1">
            {navItems(user).map((item) => (
              <Link
                key={item.page}
                href={item.href}
                aria-current={item.page === page ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors",
                  item.page === page
                    ? "bg-ink-raised text-ink-foreground"
                    : "text-ink-muted hover:text-ink-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-3 text-sm">
            <span className="hidden text-end leading-tight sm:block">
              <span className="block font-semibold">{user.name}</span>
              <span className="block text-xs text-ink-muted">
                {user.organisationName ?? "Staff"} · {user.role}
              </span>
            </span>
            <form action={signOut}>
              <Button type="submit" variant="inverse" size="touch">
                <LogOut aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[110rem] flex-1 px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {children}
      </main>
    </div>
  );
}
