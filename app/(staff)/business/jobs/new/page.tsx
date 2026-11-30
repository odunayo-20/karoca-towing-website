import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { CreateJobForm } from "@/components/admin/create-job-form";
import { listOrganisations } from "@/lib/admin/jobs";
import { canEditJobs, homePath, isStaff, requireUser } from "@/lib/auth/guard";
import en from "@/lib/i18n/messages/en";

export const metadata = { title: "Create job" };

export default async function CreateJobPage() {
  const user = await requireUser();
  if (!canEditJobs(user)) redirect(homePath(user));
  const organisations = isStaff(user) ? await listOrganisations() : null;

  return (
    <AdminShell user={user} page="create" title="Create job">
      <CreateJobForm
        organisations={organisations}
        contract={{
          organisationName: user.organisationName,
          targetArrivalMinutes: user.targetArrivalMinutes,
        }}
        searchLabels={en.requestPage.search}
        mapLabels={en.requestPage.map}
      />
    </AdminShell>
  );
}
