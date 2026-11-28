import type { ServiceKey } from "@/lib/business";

import type { Locale } from "./config";

interface TitledText {
  title: string;
  text: string;
}

export interface Dictionary {
  meta: { title: string; description: string };
  nav: { services: string; howItWorks: string; coverage: string };
  header: { call: string; languageLabel: string; mainNavLabel: string };
  hero: {
    badge: string;
    title: string;
    text: string;
    callCta: string;
    servicesCta: string;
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
    hoursTitle: string;
    hoursText: string;
  };
  cta: { title: string; text: string };
  servicesPage: {
    meta: { title: string; description: string };
    title: string;
    intro: string;
    indexLabel: string;
    /** Link text on the home page pointing to this page. */
    allLink: string;
    details: Record<ServiceKey, string>;
    pricing: {
      title: string;
      text: string;
      factors: [TitledText, TitledText, TitledText, TitledText];
    };
  };
  footer: { rights: string; languages: string };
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
