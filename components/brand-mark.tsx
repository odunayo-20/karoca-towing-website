/**
 * Square brand mark for generated images (favicon, home-screen icon).
 * Image generation cannot read CSS variables or oklch, so the brand colours
 * from `app/globals.css` are repeated here as hex.
 */
export const brandColors = {
  ink: "#02040a",
  inkRaised: "#14171f",
  primary: "#ff9a1f",
  inkForeground: "#fafafa",
  inkMuted: "#c5c9d1",
} as const;

/**
 * Custom Karoca Transporti mark: a bold, high-contrast flatbed tow truck
 * carrying a car in brand amber and white on a near-black tile, designed to
 * stay sharp from 16 px browser tabs up to 192 px home-screen icons.
 */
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
        border: `${Math.max(1, Math.round(size * 0.03))}px solid ${brandColors.inkRaised}`,
      }}
    >
      <svg
        width={Math.round(size * 0.8)}
        height={Math.round(size * 0.8)}
        viewBox="0 0 64 64"
        fill="none"
      >
        {/* Amber warning beacon on the cab roof */}
        <rect x="44" y="18" width="6" height="4" rx="1.5" fill={brandColors.primary} />

        {/* Passenger car silhouette resting on the flatbed */}
        <path
          d="M11 32 L15 24 C15.7 22.7 17 22 18.5 22 L29 22 C30.4 22 31.6 22.6 32.4 23.8 L36 29 L38 30 L38 33 L11 33 Z"
          fill={brandColors.inkForeground}
        />
        {/* Car window cutout */}
        <path
          d="M17.2 28.2 L19.2 24.4 L28.4 24.4 L31.5 28.2 Z"
          fill={brandColors.ink}
        />

        {/* Flatbed deck & rear ramp */}
        <path
          d="M6 39 L9 35 L40 35 L40 41 L6 41 Z"
          fill={brandColors.primary}
        />

        {/* Heavy-duty truck cab */}
        <path
          d="M42 23 L51.5 23 C53.2 23 54.6 24 55.3 25.5 L58 31.5 L58 41 L42 41 Z"
          fill={brandColors.primary}
        />
        {/* Cab windshield cutout */}
        <path
          d="M45.5 26 L51.2 26 L54 32 L45.5 32 Z"
          fill={brandColors.ink}
        />

        {/* Wheels (rear flatbed axle + front cab axle) */}
        <circle cx="17" cy="43" r="5.5" fill={brandColors.ink} />
        <circle cx="17" cy="43" r="4" fill={brandColors.inkForeground} />
        <circle cx="17" cy="43" r="1.6" fill={brandColors.ink} />

        <circle cx="50" cy="43" r="5.5" fill={brandColors.ink} />
        <circle cx="50" cy="43" r="4" fill={brandColors.inkForeground} />
        <circle cx="50" cy="43" r="1.6" fill={brandColors.ink} />

        {/* Amber road accent bar */}
        <rect x="6" y="51" width="52" height="3" rx="1.5" fill={brandColors.primary} />
      </svg>
    </div>
  );
}
