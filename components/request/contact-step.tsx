"use client";

import { Banknote, CreditCard, Wallet } from "lucide-react";

import { FormField, inputClass } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { ChoiceTiles } from "./choice-tiles";
import { useRequestField } from "./use-request-field";

interface ContactStepProps {
  labels: Dictionary["requestPage"];
  optionalLabel: string;
}

export function ContactStep({ labels, optionalLabel }: ContactStepProps) {
  const { id, error, control, register } = useRequestField(labels.errors);
  const text = labels.contact;

  return (
    <>
      <FormField reserveError id={id("contact.name")} label={text.name} error={error("contact.name")}>
        <Input {...control("contact.name")} type="text" autoComplete="name" className={inputClass} />
      </FormField>

      <FormField
        reserveError
        id={id("contact.phone")}
        label={text.phone}
        hint={text.phoneHint}
        error={error("contact.phone")}
      >
        <Input
          {...control("contact.phone", { hasHint: true })}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={inputClass}
        />
      </FormField>

      <FormField
        reserveError
        id={id("contact.email")}
        label={text.email}
        optionalLabel={optionalLabel}
        error={error("contact.email")}
      >
        <Input {...control("contact.email")} type="email" autoComplete="email" className={inputClass} />
      </FormField>

      {business.cardOnSite ? (
        <ChoiceTiles
          id={id("contact.payment")}
          legend={text.payment}
          registration={register("contact.payment")}
          error={error("contact.payment")}
          className="grid-cols-1 sm:grid-cols-2"
          choices={[
            { value: "cash", label: text.payments.cash, icon: Banknote },
            { value: "card", label: text.payments.card, icon: CreditCard },
          ]}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-base font-semibold">{text.payment}</p>
          <p className="flex items-center gap-3 rounded-xl bg-background p-4">
            <Wallet aria-hidden="true" className="size-5 shrink-0" />
            {text.cashOnly}
          </p>
        </div>
      )}

      <FormField
        reserveError
        id={id("contact.notes")}
        label={text.notes}
        optionalLabel={optionalLabel}
        error={error("contact.notes")}
      >
        <Textarea
          {...control("contact.notes")}
          rows={3}
          className="min-h-24 bg-background px-3 py-3 text-base md:text-base"
        />
      </FormField>
    </>
  );
}
