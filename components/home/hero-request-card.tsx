"use client";

import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { AddressSearch } from "@/components/request/address-search";
import { ChoiceTiles } from "@/components/request/choice-tiles";
import { LocateButton, LocateMessages } from "@/components/request/locate-button";
import { situationIcons } from "@/components/request/request-icons";
import { emptyDraft } from "@/components/request/request-steps";
import { usePickupLocation } from "@/components/request/use-pickup-location";
import { readDraft, saveDraft } from "@/components/request/use-request-draft";
import { useRequestField } from "@/components/request/use-request-field";
import { Button } from "@/components/ui/button";
import { rememberEntry, trackEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { situations } from "@/lib/tow-request/options";
import { towRequestSchema, type TowRequestInput } from "@/lib/tow-request/schema";

interface HeroRequestCardProps {
  locale: Locale;
  labels: Dictionary["requestPage"];
}

/**
 * The first answers of the request flow, on the home page. Sending them opens
 * the flow at the next step with these answers already filled in.
 */
export function HeroRequestCard({ locale, labels }: HeroRequestCardProps) {
  const router = useRouter();
  // Opening the next page can take a moment (a slow connection, or the first visit in development).
  const [opening, startOpening] = useTransition();
  const form = useForm<TowRequestInput>({
    defaultValues: { pickup: { address: "", position: null, note: "" }, details: { plate: "" } },
  });
  const location = usePickupLocation(form, locale);

  const start = form.handleSubmit(({ pickup, details }) => {
    if (!towRequestSchema.shape.pickup.shape.address.safeParse(pickup.address).success) {
      // The button stays enabled; an unknown pickup is explained at the field.
      form.setError("pickup.address", { message: "pickupRequired" }, { shouldFocus: true });
      return;
    }
    const draft = readDraft() ?? emptyDraft();
    saveDraft({
      ...draft,
      pickup: { ...draft.pickup, address: pickup.address, position: pickup.position },
      details: { ...draft.details, ...(details.situation ? { situation: details.situation } : {}) },
    });
    // So the request flow can tell that this visit began on the home page.
    rememberEntry("home");
    trackEvent("Home form continued", { language: locale, choseSituation: Boolean(details.situation) });
    startOpening(() => router.push(`/${locale}/request?step=details`));
  });

  return (
    <FormProvider {...form}>
      <form
        onSubmit={(event) => void start(event)}
        noValidate
        className="flex w-full flex-col gap-5 rounded-2xl bg-background p-4 text-foreground shadow-lg sm:p-6 lg:gap-3 lg:bg-ink-raised lg:p-5 lg:text-ink-foreground lg:shadow-none"
      >
        <h2 className="text-xl font-bold">{labels.start.title}</h2>
        <HeroFields locale={locale} labels={labels} location={location} />
        <p className="flex items-start gap-2 text-sm text-muted-foreground lg:hidden">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {labels.start.note}
        </p>
        <Button type="submit" size="xl" className="w-full" disabled={opening} aria-busy={opening}>
          {labels.start.submit}
          {opening ? (
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <ArrowRight aria-hidden="true" />
          )}
        </Button>
      </form>
    </FormProvider>
  );
}

/** Inside the form provider, so the shared field helpers can reach the form. */
function HeroFields({ locale, labels, location }: HeroRequestCardProps & { location: ReturnType<typeof usePickupLocation> }) {
  const { id, error, register } = useRequestField(labels.errors);

  return (
    <>
      <AddressSearch
        id={id("pickup.address")}
        label={labels.pickup.address}
        error={error("pickup.address")}
        fields={{ address: "pickup.address", position: "pickup.position" }}
        locale={locale}
        labels={labels.search}
        compact
        action={<LocateButton beside location={location} labels={labels.pickup} />}
      />
      <LocateMessages location={location} labels={labels.pickup} />
      <ChoiceTiles
        id={id("details.situation")}
        legend={labels.details.situationLabel}
        registration={register("details.situation")}
        layout="chip"
        choices={situations.map((value) => ({
          value,
          label: labels.details.situations[value],
          icon: situationIcons[value],
        }))}
      />
    </>
  );
}
