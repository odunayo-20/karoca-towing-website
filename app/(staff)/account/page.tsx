import { ConsoleShell } from "@/components/admin/console/shell";
import { PageLoading } from "@/components/admin/page-loading";
import { PasswordForm } from "@/components/admin/password-form";
import { PortalShell } from "@/components/admin/portal-shell";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { isStaff, requireUser } from "@/lib/auth/guard";

export const metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <PageLoading layout="form">
      <Account />
    </PageLoading>
  );
}

async function Account() {
  const user = await requireUser();
  const { t } = await getAdminI18n();
  const who = `${user.name} · ${user.email}${user.organisationName ? ` · ${user.organisationName}` : ""}`;

  const content = (
    <section aria-labelledby="password-heading" className="flex max-w-md flex-col gap-4 rounded-xl border border-border bg-background p-5">
      <h2 id="password-heading" className="text-base font-semibold">
        {t.auth.changePasswordHeading}
      </h2>
      <PasswordForm />
    </section>
  );

  // The same page for everyone, inside the frame they already know: the staff
  // console for our staff, the business area for a business customer's users.
  return isStaff(user) ? (
    <ConsoleShell user={user} page="account" title={t.auth.title} description={who}>
      {content}
    </ConsoleShell>
  ) : (
    <PortalShell user={user} page="account" title={t.auth.title}>
      <p className="mb-4 text-muted-foreground">{who}</p>
      {content}
    </PortalShell>
  );
}
