export const BRAND = "Storeway";

// The logo from docs/design/logo.svg, drawn in the page so it needs no extra request:
// an arched door, and the way that gets narrower going in.
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <rect width="64" height="64" rx="15" className="fill-brand-700" />
      <path d="M10 55V31a22 22 0 0 1 44 0v24z" className="fill-background" />
      <path
        d="M24.7 56.0C24.2 54.9 22.5 51.5 22.0 49.5C21.4 47.4 21.1 45.4 21.3 43.5C21.5 41.6 22.2 39.7 23.0 38.0C23.8 36.3 25.1 34.7 26.2 33.2C27.2 31.7 28.4 30.3 29.3 29.1C30.2 27.8 30.9 26.7 31.4 25.7C31.8 24.7 32.0 23.8 32.0 23.2C32.1 22.6 31.7 22.2 31.7 22.0L35.2 22.0C35.3 22.2 35.7 22.6 35.8 23.2C36.0 23.8 36.0 24.7 35.9 25.7C35.8 26.7 35.5 27.8 35.2 29.1C34.8 30.3 34.1 31.7 33.8 33.2C33.4 34.7 32.8 36.3 32.8 38.0C32.8 39.7 32.9 41.6 33.7 43.5C34.5 45.4 35.8 47.4 37.5 49.5C39.1 51.5 42.6 54.9 43.7 56.0z"
        className="fill-brand-700"
      />
    </svg>
  );
}
