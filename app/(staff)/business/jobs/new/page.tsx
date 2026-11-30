import { redirect } from "next/navigation";

import { PageLoading } from "@/components/admin/page-loading";
import { PortalShell } from "@/components/admin/portal-shell";
import { CreateJobForm } from "@/components/admin/create-job-form";
import { listOrganisations } from "@/lib/admin/jobs";
import { canEditJobs, homePath, isStaff, requirePortalUser } from "@/lib/auth/guard";
import en from "@/lib/i18n/messages/en";

export const metadata = { title: "Create job" };

export default function CreateJobPage() {
  return (
    <PageLoading>
      <CreateJobPageContent />
    </PageLoading>
  );
}

async function CreateJobPageContent() {
  const user = await requirePortalUser("/admin/jobs/new");
  if (!canEditJobs(user)) redirect(homePath(user));
  const organisations = isStaff(user) ? await listOrganisations() : null;

  return (
    <PortalShell user={user} page="create" title="Create job">
      <CreateJobForm
        organisations={organisations}
        contract={{
          organisationName: user.organisationName,
          targetArrivalMinutes: user.targetArrivalMinutes,
        }}
        searchLabels={en.requestPage.search}
        mapLabels={en.requestPage.map}
      />
    </PortalShell>
  );
}
