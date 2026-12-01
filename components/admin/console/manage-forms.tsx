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
      <Field label="Company name">
        <input name="name" required maxLength={120} className={control} />
      </Field>
      <Field label="Arrival target (minutes)">
        <input name="target" inputMode="numeric" placeholder="Leave empty if none is agreed" className={control} />
      </Field>
      <Field label="Billing address (for invoices)">
        <input name="address" maxLength={200} className={control} />
      </Field>
      <Field label="Tax number (OIB or VAT number)">
        <input name="taxId" maxLength={40} className={control} />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? <p role="status" className="text-sm font-medium text-green-800">Business added.</p> : null}
      <Button type="submit" size="touch" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        Add business
      </Button>
    </form>
  );
}

export function UserForm({ organisations }: { organisations: { id: string; name: string }[] }) {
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
      <Field label="Name">
        <input name="name" required autoComplete="off" className={control} />
      </Field>
      <Field label="Email">
        <input name="email" type="email" required autoComplete="off" className={control} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Role">
          <select name="role" defaultValue="dispatcher" className={control}>
            {userRoles.map((role) => (
              <option key={role} value={role}>
                {role[0].toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Belongs to">
          <select name="organisationId" defaultValue="" className={control}>
            <option value="">Our staff</option>
            {organisations.map((organisation) => (
              <option key={organisation.id} value={organisation.id}>
                {organisation.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Temporary password (12+ characters)">
        <input name="password" type="password" required minLength={12} autoComplete="new-password" className={control} />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? <p role="status" className="text-sm font-medium text-green-800">User added.</p> : null}
      <Button type="submit" size="touch" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        Add user
      </Button>
    </form>
  );
}

/** Per-row controls on the team table: turn access off or on, set a new password. */
export function UserRowActions({ id, active, isYou }: { id: string; active: boolean; isYou: boolean }) {
  const { run, pending, error, saved } = useAction();
  const [resetting, setResetting] = useState(false);
  const [password, setPassword] = useState("");

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={pending} onClick={() => setResetting((open) => !open)} aria-expanded={resetting}>
          Reset password
        </Button>
        {isYou ? null : (
          <Button variant={active ? "destructive" : "outline"} size="sm" disabled={pending} onClick={() => run(() => setUserActive(id, !active))}>
            {active ? "Turn off" : "Turn on"}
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
            New password
          </label>
          <input
            id={`pw-${id}`}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="New password (12+)"
            minLength={12}
            required
            autoComplete="new-password"
            className={cn(control, "h-8 w-48")}
          />
          <Button type="submit" size="sm" disabled={pending}>
            Save
          </Button>
        </form>
      ) : null}
      {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : null}
      {saved && !resetting ? <p role="status" className="text-xs font-medium text-green-800">Saved.</p> : null}
    </div>
  );
}

/** Edits a business's arrival target in place: shows the value, opens a small form to change it. */
export function TargetEditor({ id, minutes }: { id: string; minutes: number | null }) {
  const { run, pending, error } = useAction();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(minutes === null ? "" : String(minutes));

  if (!editing) {
    return (
      <span className="inline-flex items-center justify-end gap-2">
        {minutes === null ? <span className="text-muted-foreground">None</span> : `${minutes} min`}
        <Button variant="ghost" size="sm" onClick={() => setEditing(true)} aria-label="Edit arrival target">
          Edit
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
          Arrival target in minutes
        </label>
        <input
          id={`target-${id}`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          inputMode="numeric"
          placeholder="Minutes"
          className={cn(control, "h-8 w-24 text-end")}
        />
        <Button type="submit" size="sm" disabled={pending}>
          Save
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </span>
      {error ? <span role="alert" className="text-xs font-medium text-destructive">{error}</span> : null}
    </form>
  );
}

/** Edits a business's billing address and tax number, which are printed on its invoices. */
export function DetailsEditor({ id, address, taxId }: { id: string; address: string | null; taxId: string | null }) {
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
            "No billing details yet"
          )}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setEditing(true)} aria-label="Edit billing details">
          Edit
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
        Billing address
      </label>
      <input id={`address-${id}`} value={addressValue} onChange={(event) => setAddressValue(event.target.value)} placeholder="Billing address" maxLength={200} className={cn(control, "h-8")} />
      <label className="sr-only" htmlFor={`tax-${id}`}>
        Tax number
      </label>
      <input id={`tax-${id}`} value={taxValue} onChange={(event) => setTaxValue(event.target.value)} placeholder="OIB or VAT number" maxLength={40} className={cn(control, "h-8")} />
      <span className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          Save
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </span>
      {error ? <span role="alert" className="text-xs font-medium text-destructive">{error}</span> : null}
    </form>
  );
}

export function DriverForm() {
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
      <Field label="Name">
        <input name="name" required maxLength={80} autoComplete="off" className={control} />
      </Field>
      <Field label="Phone">
        <input name="phone" type="tel" maxLength={30} autoComplete="off" className={control} />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
      {saved ? <p role="status" className="text-sm font-medium text-green-800">Driver added.</p> : null}
      <Button type="submit" size="touch" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        Add driver
      </Button>
    </form>
  );
}

/** Turns a driver off or on, from the drivers table. */
export function DriverActiveButton({ id, active }: { id: string; active: boolean }) {
  const { run, pending, error } = useAction();
  return (
    <span className="flex flex-col items-end gap-1">
      <Button variant={active ? "outline" : "default"} size="sm" disabled={pending} onClick={() => run(() => setDriverActive(id, !active))}>
        {active ? "Turn off" : "Turn on"}
      </Button>
      {error ? <span role="alert" className="text-xs font-medium text-destructive">{error}</span> : null}
    </span>
  );
}
