import { redirect } from "next/navigation";

import { CreateJobForm } from "@/components/admin/create-job-form";
import { ConsoleShell } from "@/components/admin/console/shell";
import { PageLoading } from "@/components/admin/page-loading";
import { listOrganisations } from "@/lib/admin/jobs";
import { canEditJobs, requireStaff } from "@/lib/auth/guard";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionary";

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
  const [organisations, { t, locale }] = await Promise.all([listOrganisations(), getAdminI18n()]);
  const publicSite = await getDictionary(locale);

  return (
    <ConsoleShell
      user={user}
      page="jobs"
      title={t.jobs.newPage.title}
      description={t.jobs.newPage.description}
    >
      <CreateJobForm
        organisations={organisations}
        contract={{ organisationName: null, targetArrivalMinutes: null }}
        searchLabels={publicSite.requestPage.search}
        mapLabels={publicSite.requestPage.map}
      />
    </ConsoleShell>
  );
}
