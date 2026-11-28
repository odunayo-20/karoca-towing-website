import {
  Clock,
  HandCoins,
  MessageSquareText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

export type PrincipleKey = keyof Dictionary["aboutPage"]["principles"]["items"];

export const principleIcons: Record<PrincipleKey, LucideIcon> = {
  available: Clock,
  price: HandCoins,
  care: ShieldCheck,
  communication: MessageSquareText,
};

/** Only promise round-the-clock availability when the business offers it. */
export const visiblePrincipleKeys: PrincipleKey[] = (
  ["available", "price", "care", "communication"] as const
).filter((key) => key !== "available" || business.openAllHours);
