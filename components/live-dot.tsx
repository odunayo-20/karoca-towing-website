/** Amber status dot next to "Open 24/7", with a slow ring when motion is allowed. */
export function LiveDot() {
  return (
    <span aria-hidden="true" className="relative flex size-2">
      <span className="absolute inset-0 rounded-full bg-primary motion-safe:animate-[live-ping_2.4s_ease-out_infinite]" />
      <span className="relative size-2 rounded-full bg-primary" />
    </span>
  );
}
