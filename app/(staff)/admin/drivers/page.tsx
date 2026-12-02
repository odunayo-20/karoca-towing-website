import { DriverActiveButton, DriverForm } from "@/components/admin/console/manage-forms";
import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel, StatusDot } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { formatDate } from "@/lib/admin/format";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { driverRows } from "@/lib/admin/drivers";
import { requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Drivers" };

export default function DriversPage() {
  return (
    <PageLoading layout="table">
      <Drivers />
    </PageLoading>
  );
}

async function Drivers() {
  const user = await requireStaff();
  const { t, locale } = await getAdminI18n();
  const rows = await driverRows();
  const admin = user.role === "admin";

  return (
    <ConsoleShell
      user={user}
      page="drivers"
      title={t.drivers.title}
      description={t.drivers.description}
    >
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Panel>
          {rows.length === 0 ? (
            <EmptyState title={t.drivers.emptyTitle}>
              {admin ? t.drivers.emptyAdmin : t.drivers.emptyStaff}
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.drivers.columns.driver}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{t.drivers.columns.openJobs}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{t.drivers.columns.done30d}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.drivers.columns.status}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{t.drivers.columns.added}</th>
                    {admin ? (
                      <th scope="col" className="px-4 py-2.5">
                        <span className="sr-only">{t.drivers.columns.actions}</span>
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                      <th scope="row" className="px-4 py-3 text-start font-semibold">
                        {row.name}
                        {row.phone ? (
                          <a href={`tel:${row.phone.replace(/[^+\d]/g, "")}`} className="block text-xs font-normal text-muted-foreground tabular-nums underline-offset-4 hover:underline">
                            {row.phone}
                          </a>
                        ) : null}
                      </th>
                      <td className="px-4 py-3 text-end tabular-nums">{row.openJobs}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{row.doneJobs30d}</td>
                      <td className="px-4 py-3">
                        <StatusDot tone={row.active ? (row.openJobs > 0 ? "blue" : "green") : "grey"}>
                          {row.active ? (row.openJobs > 0 ? t.drivers.state.onJob : t.drivers.state.available) : t.drivers.state.off}
                        </StatusDot>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(row.createdAt, locale)}</td>
                      {admin ? (
                        <td className="px-4 py-3 text-end">
                          <DriverActiveButton id={row.id} active={row.active} />
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        {admin ? (
          <Panel title={t.drivers.addTitle} description={t.drivers.addDescription}>
            <DriverForm />
          </Panel>
        ) : null}
      </div>
    </ConsoleShell>
  );
}
