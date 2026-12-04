/**
 * Square brand mark for generated images (favicon, home-screen icon).
 * Image generation cannot read CSS variables or oklch, so the brand colours
 * from `app/globals.css` are repeated here as hex.
 */
export const brandColors = {
  ink: "#02040a",
  primary: "#ff9a1f",
  inkForeground: "#fafafa",
  inkMuted: "#c5c9d1",
} as const;

/** The lucide `truck` icon in orange on a near-black tile. */
export function BrandMark({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius,
        background: brandColors.ink,
      }}
    >
      <svg
        width={size * 0.7}
        height={size * 0.7}
        viewBox="0 0 24 24"
        fill="none"
        stroke={brandColors.primary}
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
        <path d="M15 18H9" />
        <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
        <circle cx="17" cy="18" r="2" />
        <circle cx="7" cy="18" r="2" />
      </svg>
    </div>
  );
}
