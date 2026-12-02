"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import { createJob } from "@/app/(staff)/business/actions";
import { AddressSearch } from "@/components/request/address-search";
import { RequestMap } from "@/components/request/request-map";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fill } from "@/lib/admin/i18n/config";
import { useAdminLocale, useAdminT } from "@/lib/admin/i18n/provider";
import { buildJobFormSchema, type JobFormInput } from "@/lib/admin/job-schema";
import { localeNames, locales } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { situations, vehicleTypes } from "@/lib/tow-request/options";

const selectClass =
  "h-12 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface CreateJobFormProps {
  /** Staff pick the business customer; business users book for their own. */
  organisations: { id: string; name: string; targetArrivalMinutes: number | null }[] | null;
  /** The contract summary shown beside the form. */
  contract: { organisationName: string | null; targetArrivalMinutes: number | null };
  searchLabels: Dictionary["requestPage"]["search"];
  mapLabels: Dictionary["requestPage"]["map"];
}

/** B03: book a job on behalf of a caller. */
export function CreateJobForm({ organisations, contract, searchLabels, mapLabels }: CreateJobFormProps) {
  const t = useAdminT();
  const locale = useAdminLocale();
  const c = t.jobs.create;
  const schema = useMemo(() => buildJobFormSchema(t.jobs.validation), [t]);
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<JobFormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      locale: "hr",
      claimReference: "",
      costCentre: "",
      plate: "",
      vehicle: "car",
      situation: "wontStart",
      pickup: { address: "", position: null },
      destination: { address: "", position: null },
      scheduledFor: "",
      notes: "",
      organisationId: "",
    },
  });
  const { register, handleSubmit, control, formState } = form;
  const errors = formState.errors;
  const pickupPosition = useWatch({ control, name: "pickup.position" });
  const destinationPosition = useWatch({ control, name: "destination.position" });
  const schedule = useWatch({ control, name: "scheduledFor" });
  const chosenId = useWatch({ control, name: "organisationId" });
  // Staff pick the business for the job; a business user always books for their own.
  const chosen = organisations?.find((organisation) => organisation.id === chosenId);
  const card = organisations
    ? { name: chosen?.name ?? null, target: chosen?.targetArrivalMinutes ?? null }
    : { name: contract.organisationName, target: contract.targetArrivalMinutes };

  const submit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      // A successful booking redirects, so only a failure comes back here.
      const result = await createJob(values);
      if (result && !result.ok) setServerError(result.error);
    });
  });

  const field = (name: keyof JobFormInput, label: string, extra?: { optional?: boolean; type?: string; inputMode?: "tel" }) => (
    <FormField id={name} label={label} optionalLabel={extra?.optional ? c.optional : undefined} error={errors[name]?.message as string | undefined}>
      <Input
        {...fieldAria(name, Boolean(errors[name]))}
        {...register(name)}
        type={extra?.type ?? "text"}
        inputMode={extra?.inputMode}
        className={inputClass}
      />
    </FormField>
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={(event) => void submit(event)} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm sm:p-6">
            <legend className="px-1 text-sm font-bold tracking-wide text-muted-foreground uppercase">{c.customerAndClaim}</legend>
            {field("customerName", c.customerName)}
            {field("customerPhone", c.mobileNumber, { type: "tel", inputMode: "tel" })}
            {field("customerEmail", c.customerEmail, { optional: true, type: "email" })}
            <FormField
              id="locale"
              label={c.customerLanguage}
              hint={c.customerLanguageHint}
              error={errors.locale?.message}
            >
              <select {...fieldAria("locale", Boolean(errors.locale), true)} {...register("locale")} className={selectClass}>
                {locales.map((code) => (
                  <option key={code} value={code}>
                    {localeNames[code]}
                  </option>
                ))}
              </select>
            </FormField>
            {organisations ? (
              <FormField id="organisationId" label={c.businessCustomer} optionalLabel={c.businessCustomerHint}>
                <select id="organisationId" {...register("organisationId")} className={selectClass}>
                  <option value="">{c.nonePhone}</option>
                  {organisations.map((organisation) => (
                    <option key={organisation.id} value={organisation.id}>
                      {organisation.name}
                    </option>
                  ))}
                </select>
              </FormField>
            ) : null}
            {field("claimReference", c.claimReference, { optional: true })}
            {field("costCentre", c.costCentre, { optional: true })}
          </fieldset>

          <fieldset className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm sm:p-6">
            <legend className="px-1 text-sm font-bold tracking-wide text-muted-foreground uppercase">{c.vehicleSection}</legend>
            {field("plate", c.plate, { optional: true })}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="vehicle" label={c.vehicleType} error={errors.vehicle?.message}>
                <select id="vehicle" {...register("vehicle")} className={selectClass}>
                  {vehicleTypes.map((type) => (
                    <option key={type} value={type}>
                      {t.vehicles[type]}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField id="situation" label={c.whatHappened} error={errors.situation?.message}>
                <select id="situation" {...register("situation")} className={selectClass}>
                  {situations.map((type) => (
                    <option key={type} value={type}>
                      {t.situations[type]}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm sm:p-6">
            <legend className="px-1 text-sm font-bold tracking-wide text-muted-foreground uppercase">{c.locations}</legend>
            <AddressSearch
              id="pickup-address"
              label={c.pickupAddress}
              error={errors.pickup?.address?.message ?? null}
              fields={{ address: "pickup.address", position: "pickup.position" }}
              locale={locale}
              labels={searchLabels}
            />
            <AddressSearch
              id="destination-address"
              label={c.destinationAddress}
              error={errors.destination?.address?.message ?? null}
              fields={{ address: "destination.address", position: "destination.position" }}
              locale={locale}
              labels={searchLabels}
            />
          </fieldset>

          <fieldset className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm sm:p-6">
            <legend className="px-1 text-sm font-bold tracking-wide text-muted-foreground uppercase">{c.when}</legend>
            <FormField
              id="scheduledFor"
              label={c.scheduleLater}
              optionalLabel={c.scheduleLaterHint}
              hint={c.zagrebTime}
            >
              <Input {...fieldAria("scheduledFor", false, true)} {...register("scheduledFor")} type="datetime-local" className={inputClass} />
            </FormField>
            <FormField id="notes" label={c.notes} optionalLabel={c.optional} error={errors.notes?.message}>
              <Textarea {...fieldAria("notes", Boolean(errors.notes))} {...register("notes")} rows={3} className="bg-background px-3 py-2 text-base md:text-base" />
            </FormField>
          </fieldset>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <RequestMap
            mode="view"
            pickup={pickupPosition ?? null}
            destination={destinationPosition ?? null}
            onPick={() => {}}
            labels={mapLabels}
            className="h-64"
          />
          <section aria-label={c.contractAria} className="flex flex-col gap-2 rounded-2xl bg-background p-4 text-sm shadow-sm">
            <h2 className="text-base font-bold">{card.name ?? c.phoneBooking}</h2>
            <p className="text-muted-foreground">
              {card.target !== null
                ? fill(c.arrivalTarget, { n: card.target })
                : card.name
                  ? fill(c.noArrivalTarget, { name: card.name })
                  : c.phoneNoArrivalTarget}
            </p>
            <p className="text-muted-foreground">
              {c.priceAgreedLater}
            </p>
            <p className="font-medium">{schedule ? c.scheduledLater : c.dispatchNow}</p>
          </section>
          {serverError ? <FormError>{serverError}</FormError> : null}
          <Button type="submit" size="xl" disabled={pending}>
            {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
            {schedule ? c.scheduleJob : c.dispatchNow}
          </Button>
        </aside>
      </form>
    </FormProvider>
  );
}
