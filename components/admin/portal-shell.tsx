import { LayoutDashboard, LogOut, PlusCircle, Receipt, Truck, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { PortalMobileMenu } from "@/components/admin/portal-mobile-menu";
import { signOut } from "@/app/(staff)/sign-in/actions";
import { Button } from "@/components/ui/button";
import { canEditJobs, canManageInvoices, isStaff } from "@/lib/auth/guard";
import type { SessionUser } from "@/lib/auth/session";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

export type PortalPage = "dispatch" | "overview" | "create" | "invoices" | "account";

function navItems(user: SessionUser) {
  const items: { page: PortalPage; href: string; label: string; icon: LucideIcon }[] = [];
  if (isStaff(user)) items.push({ page: "dispatch", href: "/dispatch", label: "Live jobs", icon: Truck });
  items.push({
    page: "overview",
    href: "/business/overview",
    label: isStaff(user) ? "Business jobs" : "Overview",
    icon: LayoutDashboard,
  });
  if (canEditJobs(user)) {
    items.push({ page: "create", href: "/business/jobs/new", label: "Create job", icon: PlusCircle });
  }
  if (canManageInvoices(user) || (!isStaff(user) && user.role === "admin")) {
    items.push({ page: "invoices", href: "/business/invoices", label: "Invoices", icon: Receipt });
  }
  return items;
}

/** Logo, navigation and the signed-in user: shown in the sidebar and in the phone menu. */
function SidebarContent({ user, page }: { user: SessionUser; page: PortalPage }) {
  return (
    <div className="flex h-full flex-col gap-6 text-ink-foreground">
      <Link href={isStaff(user) ? "/dispatch" : "/business/overview"} className="shrink-0 self-start rounded-md">
        <Image src="/karoca-logo.png" alt={business.name} width={1200} height={600} sizes="140px" className="h-10 w-auto" />
      </Link>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {navItems(user).map(({ page: itemPage, href, label, icon: Icon }) => (
            <li key={itemPage}>
              <Link
                href={href}
                aria-current={itemPage === page ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors",
                  itemPage === page
                    ? "bg-ink-raised text-ink-foreground"
                    : "text-ink-muted hover:bg-ink-raised/60 hover:text-ink-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-ink-foreground/10 pt-4">
        <Link href="/account" className="rounded-md leading-tight hover:text-primary" title="Your account and password">
          <span className="block font-semibold">{user.name}</span>
          <span className="block text-xs text-ink-muted">
            {user.organisationName ?? "Staff"} · {user.role} · Account
          </span>
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="inverse" size="touch" className="w-full">
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}

/** Sidebar navigation (a menu on phones) shared by the staff and business screens. */
export function PortalShell({
  user,
  page,
  title,
  actions,
  children,
}: {
  user: SessionUser;
  page: PortalPage;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 bg-ink p-4 lg:block print:hidden">
        <SidebarContent user={user} page={page} />
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between bg-ink px-4 lg:hidden print:hidden">
        <Link href={isStaff(user) ? "/dispatch" : "/business/overview"} className="rounded-md">
          <Image src="/karoca-logo.png" alt={business.name} width={1200} height={600} sizes="120px" className="h-9 w-auto" />
        </Link>
        <PortalMobileMenu>
          <SidebarContent user={user} page={page} />
        </PortalMobileMenu>
      </header>

      <main className="px-4 py-6 sm:px-6 lg:ps-72 print:p-0">
        <div className="mx-auto w-full max-w-[100rem]">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
