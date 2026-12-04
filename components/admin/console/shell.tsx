import {
  BarChart3,
  Building2,
  Inbox,
  KanbanSquare,
  Truck,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Receipt,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { fill } from "@/lib/admin/i18n/config";
import { LanguageSwitch } from "@/lib/admin/i18n/language-switch";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { signOut } from "@/app/(staff)/sign-in/actions";
import { pageTitle } from "@/components/admin/brand-font";
import { WaitingAlert } from "@/components/admin/console/waiting-alert";
import { PortalMobileMenu } from "@/components/admin/portal-mobile-menu";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { waitingJobs } from "@/lib/admin/stats";
import type { SessionUser } from "@/lib/auth/session";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

export type ConsolePage =
  | "overview"
  | "analytics"
  | "jobs"
  | "board"
  | "drivers"
  | "businesses"
  | "leads"
  | "invoices"
  | "team"
  /** Opened from the user chip, not from the menu. */
  | "account";

interface NavItem {
  page: ConsolePage;
  href: string;
  label: string;
  icon: LucideIcon;
  /** Only administrators see it. */
  adminOnly?: boolean;
  badge?: number;
}

/** Reads the waiting count on the server so the alert starts from the right number. */
async function AlertSlot() {
  return <WaitingAlert initial={await waitingJobs()} />;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

async function Navigation({ user, page }: { user: SessionUser; page: ConsolePage }) {
  const [waiting, { t }] = await Promise.all([waitingJobs(), getAdminI18n()]);
  const n = t.shell.nav;
  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: n.groups.operations,
      items: [
        { page: "overview", href: "/admin", label: n.items.overview, icon: LayoutDashboard },
        { page: "jobs", href: "/admin/jobs", label: n.items.jobs, icon: ListChecks, badge: waiting },
        { page: "analytics", href: "/admin/analytics", label: n.items.analytics, icon: BarChart3 },
        { page: "board", href: "/admin/board", label: n.items.board, icon: KanbanSquare },
        { page: "drivers", href: "/admin/drivers", label: n.items.drivers, icon: Truck },
      ],
    },
    {
      label: n.groups.customers,
      items: [
        { page: "businesses", href: "/admin/businesses", label: n.items.businesses, icon: Building2 },
        { page: "leads", href: "/admin/leads", label: n.items.leads, icon: Inbox },
      ],
    },
    {
      label: n.groups.finance,
      items: [{ page: "invoices", href: "/admin/invoices", label: n.items.invoices, icon: Receipt, adminOnly: true }],
    },
    {
      label: n.groups.admin,
      items: [{ page: "team", href: "/admin/team", label: n.items.team, icon: Users, adminOnly: true }],
    },
  ];

  return (
    <nav aria-label={n.label} className="flex flex-col gap-5">
      {groups.map((group) => {
        const items = group.items.filter((item) => !item.adminOnly || user.role === "admin");
        if (items.length === 0) return null;
        return (
          <div key={group.label} className="flex flex-col gap-1">
            <p className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted/70 uppercase">{group.label}</p>
            <ul className="flex flex-col gap-0.5">
              {items.map(({ page: itemPage, href, label, icon: Icon, badge }) => (
                <li key={itemPage}>
                  <Link
                    href={href}
                    aria-current={itemPage === page ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                      itemPage === page
                        ? "bg-primary text-primary-foreground"
                        : "text-ink-muted hover:bg-ink-foreground/5 hover:text-ink-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4.5" />
                    <span className="flex-1">{label}</span>
                    {badge ? (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                          itemPage === page ? "bg-ink text-primary" : "bg-primary text-ink",
                        )}
                      >
                        <span className="sr-only">{fill(n.waiting, { count: badge })}</span>
                        {badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

async function Sidebar({ user, page }: { user: SessionUser; page: ConsolePage }) {
  const { t } = await getAdminI18n();
  return (
    <div className="flex h-full flex-col gap-6 text-ink-foreground">
      <Link href="/admin" className="shrink-0 self-start rounded-md">
        <BrandLogo className="h-14" />
      </Link>
      <Navigation user={user} page={page} />
      <div className="mt-auto">
        <LanguageSwitch tone="dark" />
      </div>
      <div className="flex items-center gap-3 border-t border-ink-foreground/10 pt-4">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-ink"
        >
          {initials(user.name)}
        </span>
        <Link href="/account" className="min-w-0 flex-1 rounded-md leading-tight hover:text-primary" title={t.shell.account.title}>
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="block text-xs text-ink-muted capitalize">{fill(t.shell.account.link, { role: t.shell.roles[user.role] })}</span>
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="inverse" size="icon-lg" aria-label={t.shell.signOut}>
            <LogOut aria-hidden="true" />
          </Button>
        </form>
      </div>
    </div>
  );
}

/**
 * The staff console: dark sidebar with grouped navigation, a top bar with
 * search, and a page area with a title and actions.
 */
export async function ConsoleShell({
  user,
  page,
  title,
  description,
  actions,
  children,
}: {
  user: SessionUser;
  page: ConsolePage;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { t } = await getAdminI18n();
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-60 bg-ink p-4 lg:block print:hidden">
        <Sidebar user={user} page={page} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur lg:ps-64 print:hidden">
        <div className="flex items-center gap-3 lg:hidden">
          <PortalMobileMenu triggerTone="light">
            <Sidebar user={user} page={page} />
          </PortalMobileMenu>
          <span className="text-sm font-semibold">{business.name}</span>
        </div>
        <div className="ms-auto flex items-center gap-2">
        <form action="/admin/jobs" role="search" className="relative hidden w-full max-w-sm sm:block">
          <label htmlFor="global-search" className="sr-only">
            {t.shell.search.label}
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-2.5 size-4 text-muted-foreground" />
          <input
            id="global-search"
            name="q"
            type="search"
            placeholder={t.shell.search.placeholder}
            className="h-9 w-full rounded-lg border border-input bg-muted/60 ps-9 pe-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          />
        </form>
          <AlertSlot />
          <LanguageSwitch />
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6 lg:ps-66 print:p-0">
        <div className="mx-auto w-full max-w-[96rem]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 print:hidden">
            <div>
              <h1 className={cn(pageTitle, "text-3xl leading-none sm:text-4xl")}>{title}</h1>
              {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
