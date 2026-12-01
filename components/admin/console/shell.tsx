import {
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
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { signOut } from "@/app/(staff)/sign-in/actions";
import { WaitingAlert } from "@/components/admin/console/waiting-alert";
import { PortalMobileMenu } from "@/components/admin/portal-mobile-menu";
import { Button } from "@/components/ui/button";
import { waitingJobs } from "@/lib/admin/stats";
import type { SessionUser } from "@/lib/auth/session";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

export type ConsolePage =
  | "overview"
  | "jobs"
  | "board"
  | "drivers"
  | "businesses"
  | "leads"
  | "invoices"
  | "team";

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
  const waiting = await waitingJobs();
  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: "Operations",
      items: [
        { page: "overview", href: "/admin", label: "Overview", icon: LayoutDashboard },
        { page: "jobs", href: "/admin/jobs", label: "Jobs", icon: ListChecks, badge: waiting },
        { page: "board", href: "/admin/board", label: "Dispatch board", icon: KanbanSquare },
        { page: "drivers", href: "/admin/drivers", label: "Drivers", icon: Truck },
      ],
    },
    {
      label: "Customers",
      items: [
        { page: "businesses", href: "/admin/businesses", label: "Businesses", icon: Building2 },
        { page: "leads", href: "/admin/leads", label: "Demo requests", icon: Inbox },
      ],
    },
    {
      label: "Finance",
      items: [{ page: "invoices", href: "/admin/invoices", label: "Invoices", icon: Receipt, adminOnly: true }],
    },
    {
      label: "Admin",
      items: [{ page: "team", href: "/admin/team", label: "Team", icon: Users, adminOnly: true }],
    },
  ];

  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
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
                        ? "bg-ink-foreground/10 text-ink-foreground"
                        : "text-ink-muted hover:bg-ink-foreground/5 hover:text-ink-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4.5" />
                    <span className="flex-1">{label}</span>
                    {badge ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-ink tabular-nums">
                        <span className="sr-only">{badge} waiting, </span>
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

function Sidebar({ user, page }: { user: SessionUser; page: ConsolePage }) {
  return (
    <div className="flex h-full flex-col gap-6 text-ink-foreground">
      <Link href="/admin" className="shrink-0 self-start rounded-md px-1">
        <Image src="/logo.png" alt={business.name} width={2172} height={724} sizes="132px" className="h-9 w-auto" />
      </Link>
      <Navigation user={user} page={page} />
      <div className="mt-auto flex items-center gap-3 border-t border-ink-foreground/10 pt-4">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-ink"
        >
          {initials(user.name)}
        </span>
        <Link href="/account" className="min-w-0 flex-1 rounded-md leading-tight hover:text-primary" title="Your account and password">
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="block text-xs text-ink-muted capitalize">{user.role} · Account</span>
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="inverse" size="icon-lg" aria-label="Sign out">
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
export function ConsoleShell({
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
            Search jobs by number, name, phone, plate or address
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-2.5 size-4 text-muted-foreground" />
          <input
            id="global-search"
            name="q"
            type="search"
            placeholder="Search jobs, phones, plates…"
            className="h-9 w-full rounded-lg border border-input bg-muted/60 ps-9 pe-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          />
        </form>
          <AlertSlot />
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6 lg:ps-66 print:p-0">
        <div className="mx-auto w-full max-w-[96rem]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 print:hidden">
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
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
