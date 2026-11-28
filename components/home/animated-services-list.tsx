"use client";

import { ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";

import { serviceIcons } from "@/components/service-icons";
import { serviceKeys } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface AnimatedServicesListProps {
  locale: Locale;
  items: Dictionary["services"]["items"];
}

export function AnimatedServicesList({
  locale,
  items,
}: AnimatedServicesListProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <ul className="divide-y divide-border border-y border-border">
      {serviceKeys.map((key, index) => {
        const Icon = serviceIcons[key];
        const item = items[key];
        const href =
          key === "towing"
            ? `/${locale}/services/towing`
            : `/${locale}/services#${key}`;

        return (
          <motion.li
            key={key}
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 14 }
            }
            whileInView={
              shouldReduceMotion
                ? undefined
                : { opacity: 1, y: 0 }
            }
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.4,
              delay: shouldReduceMotion ? 0 : index * 0.06,
              ease: "easeOut",
            }}
          >
            <Link
              href={href}
              className="group flex items-start gap-4 py-5 transition-colors hover:bg-muted sm:-mx-3 sm:rounded-xl sm:px-3"
            >
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-primary"
              >
                <Icon className="size-6" />
              </span>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-1 text-muted-foreground">{item.text}</p>
              </div>
              <ChevronRight
                aria-hidden="true"
                className="mt-3 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
          </motion.li>
        );
      })}
    </ul>
  );
}
