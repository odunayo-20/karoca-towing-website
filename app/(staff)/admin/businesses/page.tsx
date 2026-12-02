import { DetailsEditor, OrganisationForm, TargetEditor } from "@/components/admin/console/manage-forms";
import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { formatDate, formatMoney } from "@/lib/admin/format";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { organisationRows } from "@/lib/admin/stats";
import { requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Businesses" };

export default function BusinessesPage() {
  return (
    <PageLoading layout="table">
      <Businesses />
    </PageLoading>
  );
}

async function Businesses() {
  const { t, locale } = await getAdminI18n();
  const user = await requireStaff();
  const rows = await organisationRows();
  const admin = user.role === "admin";

  return (
    <ConsoleShell
      user={user}
      page="businesses"
      title={t.businesses.title}
      description={t.businesses.description}
    >
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Panel>
          {rows.length === 0 ? (
            <EmptyState title={t.businesses.emptyTitle}>
              {admin
                ? t.businesses.emptyAdmin
                : t.businesses.emptyOther}
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.businesses.columns.business}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{t.businesses.columns.users}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{t.businesses.columns.jobs30d}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{t.businesses.columns.arrivalTarget}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{t.businesses.columns.openBalance}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.businesses.columns.since}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                      <th scope="row" className="px-4 py-3 text-start font-semibold">
                        {row.name}
                        {admin ? (
                          <div className="mt-1 max-w-72 font-normal">
                            <DetailsEditor id={row.id} address={row.address} taxId={row.taxId} />
                          </div>
                        ) : null}
                      </th>
                      <td className="px-4 py-3 text-end tabular-nums">{row.users}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{row.jobs30d}</td>
                      <td className="px-4 py-3 text-end tabular-nums">
                        {admin ? (
                          <TargetEditor id={row.id} minutes={row.targetArrivalMinutes} />
                        ) : row.targetArrivalMinutes === null ? (
                          <span className="text-muted-foreground">{t.businesses.none}</span>
                        ) : (
                          fill(t.businesses.minutes, { n: row.targetArrivalMinutes })
                        )}
                      </td>
                      <td className="px-4 py-3 text-end tabular-nums">{formatMoney(row.openBalanceCents, locale)}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(row.createdAt, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        {admin ? (
          <Panel title={t.businesses.addTitle} description={t.businesses.addDescription}>
            <OrganisationForm />
          </Panel>
        ) : null}
      </div>
    </ConsoleShell>
  );
}
