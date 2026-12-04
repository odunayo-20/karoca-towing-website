import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { brandColors } from "@/components/brand-mark";
import { business } from "@/lib/business";
import { defaultLocale, isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = business.name;

/** Built once per language at deploy time, so crawlers get it from the CDN instantly. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Link preview for WhatsApp, Facebook and others, in the page's language. */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { hero } = await getDictionary(isLocale(lang) ? lang : defaultLocale);
  const logo = await readFile(join(process.cwd(), "public/karoca-logo.png"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: brandColors.ink,
          color: brandColors.inkForeground,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            padding: "0 72px",
            flex: 1,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 600 }}>
            <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08 }}>
              {hero.title.replace("{city}", business.city)}
            </div>
            <div style={{ fontSize: 52, fontWeight: 700, color: brandColors.primary }}>
              {business.phone.display}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- image generation needs a plain img */}
          <img
            src={`data:image/png;base64,${logo.toString("base64")}`}
            width={480}
            height={240}
            alt=""
          />
        </div>
        <div style={{ height: 20, background: brandColors.primary }} />
      </div>
    ),
    size,
  );
}
