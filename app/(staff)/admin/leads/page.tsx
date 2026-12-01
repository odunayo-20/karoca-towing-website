import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { formatDateTime } from "@/lib/admin/format";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { demoRequestRows } from "@/lib/admin/people";
import { requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Demo requests" };

export default function LeadsPage() {
  return (
    <PageLoading layout="table">
      <Leads />
    </PageLoading>
  );
}

async function Leads() {
  const { t, locale } = await getAdminI18n();
  const user = await requireStaff();
  const rows = await demoRequestRows();

  return (
    <ConsoleShell
      user={user}
      page="leads"
      title={t.leads.title}
      description={t.leads.description}
    >
      <Panel>
        {rows.length === 0 ? (
          <EmptyState title={t.leads.emptyTitle}>
            {t.leads.emptyBody}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.leads.columns.company}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.leads.columns.contact}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.leads.columns.country}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.leads.columns.jobsAMonth}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.leads.columns.received}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                    <th scope="row" className="px-4 py-3 text-start font-semibold">
                      {row.company}
                    </th>
                    <td className="px-4 py-3">
                      {row.contactName}, {row.role}
                      <a href={`mailto:${row.email}`} className="block text-xs text-muted-foreground underline underline-offset-4">
                        {row.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">{row.country}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.monthlyJobs ?? "–"}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(row.createdAt, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </ConsoleShell>
  );
}
