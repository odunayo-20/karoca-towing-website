import { redirect } from "next/navigation";

import { UserForm, UserRowActions } from "@/components/admin/console/manage-forms";
import { ConsoleShell } from "@/components/admin/console/shell";
import { Panel, StatusDot } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { formatDate } from "@/lib/admin/format";
import { listOrganisations } from "@/lib/admin/jobs";
import { teamMembers } from "@/lib/admin/people";
import { requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <PageLoading layout="table">
      <Team />
    </PageLoading>
  );
}

async function Team() {
  const user = await requireStaff();
  if (user.role !== "admin") redirect("/admin");
  const [members, organisations] = await Promise.all([teamMembers(), listOrganisations()]);

  return (
    <ConsoleShell
      user={user}
      page="team"
      title="Team"
      description="Everyone who can sign in: our staff and business customers' users."
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">Person</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">Role</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">Belongs to</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">Access</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-medium">Added</th>
                  <th scope="col" className="px-4 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-b border-border align-top last:border-0">
                    <td className="px-4 py-3">
                      <span className="block font-semibold">
                        {member.name}
                        {member.id === user.id ? (
                          <span className="ms-2 text-xs font-normal text-muted-foreground">(you)</span>
                        ) : null}
                      </span>
                      <span className="block text-xs text-muted-foreground">{member.email}</span>
                    </td>
                    <td className="px-4 py-3 capitalize">{member.role}</td>
                    <td className="px-4 py-3">{member.organisationName ?? "Our staff"}</td>
                    <td className="px-4 py-3">
                      <StatusDot tone={member.active ? "green" : "grey"}>
                        {member.active ? "Active" : "Turned off"}
                      </StatusDot>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(member.createdAt)}</td>
                    <td className="px-4 py-3">
                      <UserRowActions id={member.id} active={member.active} isYou={member.id === user.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Add a user" description="They sign in at /sign-in with this email and password.">
          <UserForm organisations={organisations.map(({ id, name }) => ({ id, name }))} />
        </Panel>
      </div>
    </ConsoleShell>
  );
}
