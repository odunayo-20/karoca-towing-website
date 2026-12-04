import Image from "next/image";
import { redirect } from "next/navigation";

import { PageLoading } from "@/components/admin/page-loading";
import { SignInForm } from "@/components/admin/sign-in-form";
import { homePath } from "@/lib/auth/guard";
import { getSessionUser } from "@/lib/auth/session";
import { business } from "@/lib/business";

export const metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <PageLoading>
      <SignInPageContent />
    </PageLoading>
  );
}

async function SignInPageContent() {
  const user = await getSessionUser();
  if (user) redirect(homePath(user));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-8 px-4 py-12">
      <div className="flex flex-col gap-5 rounded-2xl bg-ink p-5 text-ink-foreground">
        <Image
          src="/karoca-logo.png"
          alt={business.name}
          width={1200}
          height={600}
          priority
          sizes="160px"
          className="h-20 w-auto self-start"
        />
        <p className="text-sm text-ink-muted">Staff and business customers</p>
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
        <p className="text-muted-foreground">
          Use the email and password you were given. You do not need an account to ask for a tow.
        </p>
      </div>
      <SignInForm />
    </main>
  );
}
