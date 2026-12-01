import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { PageLoading } from "@/components/admin/page-loading";
import { PasswordForm } from "@/components/admin/password-form";
import { buttonVariants } from "@/components/ui/button";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { homePath, requireUser } from "@/lib/auth/guard";

export const metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <PageLoading>
      <Account />
    </PageLoading>
  );
}

async function Account() {
  const user = await requireUser();
  const { t } = await getAdminI18n();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-8 px-4 py-12">
      <Link href={homePath(user)} className={buttonVariants({ variant: "outline", size: "touch", className: "self-start" })}>
        <ArrowLeft aria-hidden="true" />
        {t.auth.back}
      </Link>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">{t.auth.title}</h1>
        <p className="text-muted-foreground">
          {user.name} · {user.email}
          {user.organisationName ? ` · ${user.organisationName}` : ""}
        </p>
      </div>
      <section aria-labelledby="password-heading" className="flex flex-col gap-4">
        <h2 id="password-heading" className="text-xl font-bold">
          {t.auth.changePasswordHeading}
        </h2>
        <PasswordForm />
      </section>
    </main>
  );
}
