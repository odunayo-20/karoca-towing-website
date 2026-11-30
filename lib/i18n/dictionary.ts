import type { ServiceKey } from "@/lib/business";
import type { ContactFieldError } from "@/lib/contact/schema";

import type { Locale } from "./config";

interface TitledText {
  title: string;
  text: string;
}

interface QuestionAnswer {
  question: string;
  answer: string;
}

export interface Dictionary {
  meta: { title: string; description: string };
  nav: {
    services: string;
    howItWorks: string;
    help: string;
    about: string;
    contact: string;
  };
  howItWorksPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    trafficInfo: TitledText & { linkLabel: string };
  };
  header: {
    call: string;
    languageLabel: string;
    mainNavLabel: string;
    menuLabel: string;
    closeLabel: string;
  };
  hero: {
    hakBadge: string;
    title: string;
    text: string;
    callCta: string;
    servicesCta: string;
    imageAlt: string;
  };
  services: {
    title: string;
    intro: string;
    items: Record<ServiceKey, TitledText>;
  };
  steps: {
    title: string;
    intro: string;
    items: [TitledText, TitledText, TitledText];
    safety: TitledText;
  };
  coverage: {
    title: string;
    /** Contains a `{city}` placeholder replaced with the business city. */
    text: string;
    availabilityTitle: string;
    availabilityText: string;
  };
  cta: { title: string; text: string };
  servicesPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    indexLabel: string;
    /** Link text on the home page pointing to this page. */
    allLink: string;
    towingLinkLabel: string;
    towingInfoTitle: string;
    details: Record<ServiceKey, string>;
    pricing: {
      title: string;
      text: string;
      factors: [TitledText, TitledText, TitledText, TitledText];
    };
  };
  helpPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    checklist: { title: string; intro: string; items: string[] };
    faq: {
      title: string;
      cost: QuestionAnswer;
      arrival: QuestionAnswer;
      forSomeoneElse: QuestionAnswer;
      /** Answered with `steps.safety.text`, so the advice lives in one place. */
      waitingQuestion: string;
      /** Answered with `coverage.text`. */
      areaQuestion: string;
    };
  };
  aboutPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    who: { title: string; paragraphs: [string, string] };
    principles: {
      title: string;
      intro: string;
      /** `available` is only shown when `business.openAllHours` is true. */
      items: Record<"available" | "price" | "care" | "communication", TitledText>;
    };
    servicesLink: string;
  };
  contactPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    channels: { phone: string; email: string };
    base: { title: string; mapLink: string };
    form: {
      title: string;
      intro: string;
      urgentNote: string;
      name: string;
      email: string;
      phone: string;
      optional: string;
      message: string;
      privacy: string;
      /** Link text to the privacy page, shown after `privacy`. */
      privacyLink: string;
      submit: string;
      submitting: string;
      successTitle: string;
      successText: string;
      sendAnother: string;
      errors: Record<ContactFieldError, string> & {
        rateLimited: string;
        unavailable: string;
        failed: string;
      };
    };
  };
  privacyPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    /** Paragraphs may contain `{name}`, `{city}` and `{phone}` placeholders. */
    sections: { title: string; paragraphs: string[] }[];
  };
  footer: {
    rights: string;
    languages: string;
    pagesTitle: string;
    privacy: string;
  };
}

const loaders: Record<Locale, () => Promise<{ default: Dictionary }>> = {
  hr: () => import("./messages/hr"),
  en: () => import("./messages/en"),
  de: () => import("./messages/de"),
  it: () => import("./messages/it"),
  cs: () => import("./messages/cs"),
  pl: () => import("./messages/pl"),
  sl: () => import("./messages/sl"),
  es: () => import("./messages/es"),
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return (await loaders[locale]()).default;
}
