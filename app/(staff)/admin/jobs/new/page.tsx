import { redirect } from "next/navigation";

import { CreateJobForm } from "@/components/admin/create-job-form";
import { ConsoleShell } from "@/components/admin/console/shell";
import { PageLoading } from "@/components/admin/page-loading";
import { listOrganisations } from "@/lib/admin/jobs";
import { canEditJobs, requireStaff } from "@/lib/auth/guard";
import en from "@/lib/i18n/messages/en";

export const metadata = { title: "New job" };

export default function NewJobPage() {
  return (
    <PageLoading layout="form">
      <NewJob />
    </PageLoading>
  );
}

async function NewJob() {
  const user = await requireStaff();
  if (!canEditJobs(user)) redirect("/admin/jobs");
  const organisations = await listOrganisations();

  return (
    <ConsoleShell
      user={user}
      page="jobs"
      title="New job"
      description="Book a job for a caller, or on behalf of a business customer."
    >
      <CreateJobForm
        organisations={organisations}
        contract={{ organisationName: null, targetArrivalMinutes: null }}
        searchLabels={en.requestPage.search}
        mapLabels={en.requestPage.map}
      />
    </ConsoleShell>
  );
}
