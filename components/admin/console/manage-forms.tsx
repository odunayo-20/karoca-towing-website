"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";

import {
  createDriver,
  createOrganisation,
  createUser,
  resetPassword,
  setDriverActive,
  setUserActive,
  updateOrganisationDetails,
  updateOrganisationTarget,
} from "@/app/(staff)/admin/manage-actions";
import { FormError } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/action-result";
import { fill } from "@/lib/admin/i18n/config";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { userRoles } from "@/lib/admin/options";
import { cn } from "@/lib/utils";

const control =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-sm font-medium", className)}>
      {label}
      {children}
    </label>
  );
}

/** Runs an action, shows its error, and refreshes the page on success. */
function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const run = (action: () => Promise<ActionResult>, onDone?: () => void) => {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        setSaved(true);
        onDone?.();
      } else {
        setError(result.error);
      }
      router.refresh();
    });
  };
  return { run, pending, error, saved };
}

export function OrganisationForm() {
  const t = useAdminT().forms.organisation;
  const { run, pending, error, saved } = useAction();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    run(
      () =>
        createOrganisation({
          name: String(data.get("name") ?? ""),
          target: String(data.get("target") ?? ""),
          address: String(data.get("address") ?? ""),
          taxId: String(data.get("taxId") ?? ""),
        }),
      () => form.reset(),
    );
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4 p-4">
      <Field label={t.companyName}>
        <input name="name" required maxLength={120} className={control} />
      </Field>
      <Field label={t.arrivalTarget}>
        <input name="target" inputMode="numeric" placeholder={t.targetPlaceholder} className={control} />
      </Field>
      <Field label={t.billingAddress}>
        <input name="address" maxLength={200} className={control} />
      </Field>
      <Field label={t.taxNumber}>
        <input name="taxId" maxLength={40} className={control} />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? <p role="status" className="text-sm font-medium text-green-800">{t.added}</p> : null}
      <Button type="submit" size="touch" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        {t.submit}
      </Button>
    </form>
  );
}

export function UserForm({ organisations }: { organisations: { id: string; name: string }[] }) {
  const t = useAdminT().forms.user;
  const roleNames = useAdminT().team.roles;
  const { run, pending, error, saved } = useAction();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    run(
      () =>
        createUser({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          role: String(data.get("role") ?? "dispatcher") as (typeof userRoles)[number],
          organisationId: String(data.get("organisationId") ?? ""),
          password: String(data.get("password") ?? ""),
        }),
      () => form.reset(),
    );
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4 p-4">
      <Field label={t.name}>
        <input name="name" required autoComplete="off" className={control} />
      </Field>
      <Field label={t.email}>
        <input name="email" type="email" required autoComplete="off" className={control} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t.role}>
          <select name="role" defaultValue="dispatcher" className={control}>
            {userRoles.map((role) => (
              <option key={role} value={role}>
                {roleNames[role]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.belongsTo}>
          <select name="organisationId" defaultValue="" className={control}>
            <option value="">{t.ourStaff}</option>
            {organisations.map((organisation) => (
              <option key={organisation.id} value={organisation.id}>
                {organisation.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label={t.temporaryPassword}>
        <input name="password" type="password" required minLength={12} autoComplete="new-password" className={control} />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? <p role="status" className="text-sm font-medium text-green-800">{t.added}</p> : null}
      <Button type="submit" size="touch" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        {t.submit}
      </Button>
    </form>
  );
}

/** Per-row controls on the team table: turn access off or on, set a new password. */
export function UserRowActions({ id, active, isYou }: { id: string; active: boolean; isYou: boolean }) {
  const t = useAdminT().forms.userRow;
  const { run, pending, error, saved } = useAction();
  const [resetting, setResetting] = useState(false);
  const [password, setPassword] = useState("");

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={pending} onClick={() => setResetting((open) => !open)} aria-expanded={resetting}>
          {t.resetPassword}
        </Button>
        {isYou ? null : (
          <Button variant={active ? "destructive" : "outline"} size="sm" disabled={pending} onClick={() => run(() => setUserActive(id, !active))}>
            {active ? t.turnOff : t.turnOn}
          </Button>
        )}
      </div>
      {resetting ? (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => resetPassword(id, password), () => {
              setPassword("");
              setResetting(false);
            });
          }}
        >
          <label className="sr-only" htmlFor={`pw-${id}`}>
            {t.newPassword}
          </label>
          <input
            id={`pw-${id}`}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={t.newPasswordPlaceholder}
            minLength={12}
            required
            autoComplete="new-password"
            className={cn(control, "h-8 w-48")}
          />
          <Button type="submit" size="sm" disabled={pending}>
            {t.save}
          </Button>
        </form>
      ) : null}
      {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : null}
      {saved && !resetting ? <p role="status" className="text-xs font-medium text-green-800">{t.saved}</p> : null}
    </div>
  );
}

/** Edits a business's arrival target in place: shows the value, opens a small form to change it. */
export function TargetEditor({ id, minutes }: { id: string; minutes: number | null }) {
  const t = useAdminT().forms.target;
  const { run, pending, error } = useAction();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(minutes === null ? "" : String(minutes));

  if (!editing) {
    return (
      <span className="inline-flex items-center justify-end gap-2">
        {minutes === null ? <span className="text-muted-foreground">{t.none}</span> : fill(t.minutes, { n: minutes })}
        <Button variant="ghost" size="sm" onClick={() => setEditing(true)} aria-label={t.editLabel}>
          {t.edit}
        </Button>
      </span>
    );
  }
  return (
    <form
      className="flex flex-col items-end gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => updateOrganisationTarget(id, value), () => setEditing(false));
      }}
    >
      <span className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`target-${id}`}>
          {t.inputLabel}
        </label>
        <input
          id={`target-${id}`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          inputMode="numeric"
          placeholder={t.placeholder}
          className={cn(control, "h-8 w-24 text-end")}
        />
        <Button type="submit" size="sm" disabled={pending}>
          {t.save}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
          {t.cancel}
        </Button>
      </span>
      {error ? <span role="alert" className="text-xs font-medium text-destructive">{error}</span> : null}
    </form>
  );
}

/** Edits a business's billing address and tax number, which are printed on its invoices. */
export function DetailsEditor({ id, address, taxId }: { id: string; address: string | null; taxId: string | null }) {
  const t = useAdminT().forms.details;
  const { run, pending, error } = useAction();
  const [editing, setEditing] = useState(false);
  const [addressValue, setAddressValue] = useState(address ?? "");
  const [taxValue, setTaxValue] = useState(taxId ?? "");

  if (!editing) {
    return (
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {address || taxId ? (
            <>
              {address}
              {address && taxId ? " · " : ""}
              {taxId}
            </>
          ) : (
            t.none
          )}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setEditing(true)} aria-label={t.editLabel}>
          {t.edit}
        </Button>
      </div>
    );
  }
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => updateOrganisationDetails({ id, address: addressValue, taxId: taxValue }), () => setEditing(false));
      }}
    >
      <label className="sr-only" htmlFor={`address-${id}`}>
        {t.addressLabel}
      </label>
      <input id={`address-${id}`} value={addressValue} onChange={(event) => setAddressValue(event.target.value)} placeholder={t.addressLabel} maxLength={200} className={cn(control, "h-8")} />
      <label className="sr-only" htmlFor={`tax-${id}`}>
        {t.taxLabel}
      </label>
      <input id={`tax-${id}`} value={taxValue} onChange={(event) => setTaxValue(event.target.value)} placeholder={t.taxPlaceholder} maxLength={40} className={cn(control, "h-8")} />
      <span className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {t.save}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
          {t.cancel}
        </Button>
      </span>
      {error ? <span role="alert" className="text-xs font-medium text-destructive">{error}</span> : null}
    </form>
  );
}

export function DriverForm() {
  const t = useAdminT().forms.driver;
  const { run, pending, error, saved } = useAction();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    run(
      () => createDriver({ name: String(data.get("name") ?? ""), phone: String(data.get("phone") ?? "") }),
      () => form.reset(),
    );
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4 p-4">
      <Field label={t.name}>
        <input name="name" required maxLength={80} autoComplete="off" className={control} />
      </Field>
      <Field label={t.phone}>
        <input name="phone" type="tel" maxLength={30} autoComplete="off" className={control} />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? <p role="status" className="text-sm font-medium text-green-800">{t.added}</p> : null}
      <Button type="submit" size="touch" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        {t.submit}
      </Button>
    </form>
  );
}

/** Turns a driver off or on, from the drivers table. */
export function DriverActiveButton({ id, active }: { id: string; active: boolean }) {
  const t = useAdminT().forms.driver;
  const { run, pending, error } = useAction();
  return (
    <span className="flex flex-col items-end gap-1">
      <Button variant={active ? "outline" : "default"} size="sm" disabled={pending} onClick={() => run(() => setDriverActive(id, !active))}>
        {active ? t.turnOff : t.turnOn}
      </Button>
      {error ? <span role="alert" className="text-xs font-medium text-destructive">{error}</span> : null}
    </span>
  );
}
