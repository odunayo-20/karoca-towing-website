"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import { submitTowRequest } from "@/app/[lang]/request/actions";
import { FormError, FormPrivacyNote, HoneypotField } from "@/components/forms/form-parts";
import { useFormSubmission } from "@/components/forms/use-form-submission";
import { Button } from "@/components/ui/button";
import { readEntry, trackEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { towRequestSchema, type TowRequestInput } from "@/lib/tow-request/schema";

import { ContactStep } from "./contact-step";
import { DestinationStep } from "./destination-step";
import { DetailsStep } from "./details-step";
import { PickupStep } from "./pickup-step";
import { RequestMap } from "./request-map";
import { RequestSent } from "./request-sent";
import {
  firstIncompleteStep,
  isRequestStep,
  requestSteps,
  stepFields,
  type RequestDraft,
  type RequestStep,
} from "./request-steps";
import { ReviewStep } from "./review-step";
import { StepProgress } from "./step-progress";
import { usePickupLocation } from "./use-pickup-location";
import { clearDraft, saveDraft, useRequestDraft } from "./use-request-draft";

interface RequestFlowProps {
  locale: Locale;
  labels: Dictionary["requestPage"];
  /** Wording shared with the contact form (optional, sending, privacy link, server errors). */
  shared: Dictionary["contactPage"]["form"];
  callLabel: string;
}

/** The online tow request: five steps, with the current step in the URL. */
export function RequestFlow(props: RequestFlowProps) {
  const { draft, startOver } = useRequestDraft();

  if (!draft) return <RequestFlowLoading label={props.labels.loading} />;

  // A new draft (after sending) remounts the form with empty answers.
  return <RequestForm key={draft.idempotencyKey} draft={draft} onStartOver={startOver} {...props} />;
}

export function RequestFlowLoading({ label }: { label: string }) {
  return (
    <p aria-busy="true" className="flex min-h-64 items-center justify-center gap-3 text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" />
      {label}
    </p>
  );
}

interface RequestFormProps extends RequestFlowProps {
  draft: RequestDraft;
  onStartOver: () => void;
}

function RequestForm({ locale, labels, shared, callLabel, draft, onStartOver }: RequestFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const requested = useSearchParams().get("step");
  const step: RequestStep = isRequestStep(requested) ? requested : "pickup";
  const stepIndex = requestSteps.indexOf(step);
  const stepUrl = (target: RequestStep) => `${pathname}?step=${target}`;

  const form = useForm<TowRequestInput>({
    resolver: zodResolver(towRequestSchema),
    defaultValues: draft,
    mode: "onTouched",
  });
  const { control, subscribe, getValues, setValue, trigger, handleSubmit } = form;
  const location = usePickupLocation(form, locale);
  const [pickupPosition, destinationKind, destinationPosition] = useWatch({
    control,
    name: ["pickup.position", "destination.kind", "destination.position"],
  });

  const [confirmation, setConfirmation] = useState<{ id: string; reference: number; phone: string } | null>(null);
  const { serverError, pending, honeypotRef, submit } = useFormSubmission<TowRequestInput>(
    async (fields, signals) => {
      const result = await submitTowRequest({ fields, locale, ...signals });
      if (!result.ok) {
        trackEvent("Request failed", { language: locale, error: result.error, entry: readEntry() });
        return result;
      }
      // Only what kind of job it was: nothing that says who the customer is.
      trackEvent("Request sent", {
        language: locale,
        entry: readEntry(),
        situation: fields.details.situation,
        vehicle: fields.details.vehicle,
        destination: fields.destination.kind,
        gaveEmail: Boolean(fields.contact.email),
      });
      setConfirmation({ id: result.id, reference: result.reference, phone: fields.contact.phone });
      return { ok: true };
    },
    clearDraft,
  );

  // Keep every answer in the tab, so a refresh or a lost connection loses nothing.
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => saveDraft({ ...values, idempotencyKey: draft.idempotencyKey }),
      }),
    [subscribe, draft.idempotencyKey],
  );

  // A step opened from the URL before the earlier ones are complete goes back to the first gap.
  useEffect(() => {
    const allowed = firstIncompleteStep({ ...getValues(), idempotencyKey: draft.idempotencyKey });
    if (stepIndex > requestSteps.indexOf(allowed)) router.replace(stepUrl(allowed), { scroll: false });
    // stepUrl only changes with the pathname, which re-renders this component anyway.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, getValues, router, draft.idempotencyKey]);

  // Count each step once per visit, to see where people give up.
  const countedSteps = useRef(new Set<RequestStep>());
  useEffect(() => {
    if (countedSteps.current.size === 0) trackEvent("Request opened", { language: locale, entry: readEntry() });
    if (countedSteps.current.has(step)) return;
    countedSteps.current.add(step);
    trackEvent("Request step", { step, language: locale, entry: readEntry() });
  }, [step, locale]);

  // Move focus to the new step's heading so keyboard and screen reader users follow along.
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    heading.current?.focus();
  }, [step]);

  if (confirmation) {
    return (
      <RequestSent
        labels={labels.success}
        callLabel={callLabel}
        reference={confirmation.reference}
        trackHref={confirmation.reference > 0 ? `/${locale}/request/${confirmation.id}` : null}
        phone={confirmation.phone}
        onNewRequest={() => {
          onStartOver();
          router.push(stepUrl("pickup"), { scroll: false });
        }}
      />
    );
  }

  const goTo = (target: RequestStep) => router.push(stepUrl(target), { scroll: false });

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    if (step === "review") {
      await handleSubmit(submit, () =>
        goTo(firstIncompleteStep({ ...getValues(), idempotencyKey: draft.idempotencyKey })),
      )(event);
      return;
    }
    event.preventDefault();
    const fields = stepFields[step];
    if (await trigger(fields, { shouldFocus: true })) {
      goTo(requestSteps[stepIndex + 1]);
      return;
    }
    // Count the step's fields as touched, so errors clear while typing instead of
    // on blur: a blur that removes an error moves the button away from the click.
    for (const field of fields) setValue(field, getValues(field), { shouldTouch: true });
  };

  const optionalLabel = shared.optional;

  // Phones show the map only where it is used; wide screens keep it beside the form.
  const mapOnPhones = step === "pickup" || step === "destination";

  return (
    <FormProvider {...form}>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-10">
        <RequestMap
          mode={step === "pickup" ? "pick" : "view"}
          pickup={pickupPosition ?? null}
          destination={destinationKind === "address" ? (destinationPosition ?? null) : null}
          onPick={(position) => void location.pick(position)}
          labels={labels.map}
          className={cn(
            "h-72 lg:sticky lg:top-24 lg:order-last lg:block lg:h-144",
            mapOnPhones ? "" : "hidden",
          )}
        />
        <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-6">
          <StepProgress current={stepIndex + 1} total={requestSteps.length} label={labels.stepLabel} />
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-3xl leading-tight font-bold tracking-tight outline-none"
          >
            {labels.steps[step]}
          </h2>

          {step === "pickup" ? (
            <PickupStep locale={locale} labels={labels} optionalLabel={optionalLabel} location={location} />
          ) : null}
          {step === "details" ? <DetailsStep labels={labels} optionalLabel={optionalLabel} /> : null}
          {step === "destination" ? <DestinationStep locale={locale} labels={labels} /> : null}
          {step === "contact" ? <ContactStep labels={labels} optionalLabel={optionalLabel} /> : null}
          {step === "review" ? (
            <>
              <ReviewStep labels={labels} onChange={goTo} />
              <HoneypotField id="request-website" inputRef={honeypotRef} />
              <FormPrivacyNote
                text={labels.review.privacy}
                linkLabel={shared.privacyLink}
                href={`/${locale}/privacy`}
              />
              {serverError ? <FormError>{shared.errors[serverError]}</FormError> : null}
            </>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            {stepIndex > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="xl"
                onClick={() => goTo(requestSteps[stepIndex - 1])}
                className="w-full sm:w-auto"
              >
                <ArrowLeft aria-hidden="true" />
                {labels.back}
              </Button>
            ) : null}
            <Button
              type="submit"
              variant="ink"
              size="xl"
              disabled={pending}
              className="w-full sm:ms-auto sm:w-auto"
            >
              {step === "review" ? (pending ? shared.submitting : labels.review.submit) : labels.continue}
              {step === "review" ? null : <ArrowRight aria-hidden="true" />}
            </Button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}
