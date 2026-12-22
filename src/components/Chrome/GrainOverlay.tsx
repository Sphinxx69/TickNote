export function GrainOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-10"
      style={{ opacity: 'var(--grain-opacity)' }}
      aria-hidden="true"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <filter id="ticknote-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#ticknote-grain)" />
      </svg>
    </div>
  );
}
