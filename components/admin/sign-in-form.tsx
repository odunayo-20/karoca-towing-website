"use client";

import { LoaderCircle } from "lucide-react";
import { useActionState } from "react";

import { signIn, type SignInState } from "@/app/(staff)/sign-in/actions";
import { FormError, fieldAria } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

const initial: SignInState = { error: null };

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, initial);

  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className="text-base font-semibold">
          Email
        </Label>
        <Input
          {...fieldAria("email", false)}
          name="email"
          type="email"
          autoComplete="username"
          required
          className="h-12 bg-background px-3 text-base md:text-base"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="text-base font-semibold">
          Password
        </Label>
        <PasswordInput
          {...fieldAria("password", false)}
          name="password"
          autoComplete="current-password"
          required
          className="h-12 bg-background px-3 text-base md:text-base"
        />
      </div>
      {state.error ? <FormError>{state.error}</FormError> : null}
      <Button type="submit" size="xl" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        Sign in
      </Button>
    </form>
  );
}
