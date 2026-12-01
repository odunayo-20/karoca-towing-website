import { DriverActiveButton, DriverForm } from "@/components/admin/console/manage-forms";
import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel, StatusDot } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { formatDate } from "@/lib/admin/format";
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
  const rows = await driverRows();
  const admin = user.role === "admin";

  return (
    <ConsoleShell
      user={user}
      page="drivers"
      title="Drivers"
      description="Who can be assigned to a job, and what is on their plate now."
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Panel>
          {rows.length === 0 ? (
            <EmptyState title="No drivers yet">
              {admin ? "Add your drivers with the form. Then you can assign one to each job." : "An administrator adds drivers."}
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Driver</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">On a job now</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">Done, 30 days</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Status</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Added</th>
                    {admin ? (
                      <th scope="col" className="px-4 py-2.5">
                        <span className="sr-only">Actions</span>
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
                          {row.active ? (row.openJobs > 0 ? "On a job" : "Available") : "Turned off"}
                        </StatusDot>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(row.createdAt)}</td>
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
          <Panel title="Add a driver" description="They appear in the driver menu on every job.">
            <DriverForm />
          </Panel>
        ) : null}
      </div>
    </ConsoleShell>
  );
}
