/* eslint-disable @next/next/no-img-element */

// Full logo lockup (mascot + wordmark) — used where there's room,
// e.g. the top bar on wider screens and the idle/empty states.
// WebP is a fraction of the size of the original PNG exports at the
// same visual quality; every browser this app targets supports it.
export function BrandLogo({ className = "h-8" }) {
  return <img src="/logo.webp" alt="Hi Anon" className={`${className} w-auto object-contain`} />;
}

// Icon-only mark — used in tight spaces: mobile top bar, favicon
// fallback, empty states.
export function BrandIcon({ className = "h-8 w-8" }) {
  return <img src="/icon.webp" alt="" className={`${className} object-contain`} aria-hidden="true" />;
}
