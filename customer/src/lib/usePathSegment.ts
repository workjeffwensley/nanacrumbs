/**
 * Read a segment of the current URL path in a statically exported page.
 *
 * With `output: "export"` every deep link is served one pre-rendered shell
 * (/products/_/index.html or /orders/_/index.html), so `useParams()` only ever
 * returns the build-time placeholder `_`. The real value must come from the
 * browser URL, so call this inside an effect (never during render — there is no
 * `window` when the page is pre-rendered).
 *
 * Example: currentSegment(2) on "/products/country-sourdough/" -> "country-sourdough"
 */
export function currentSegment(index: number): string {
  if (typeof window === "undefined") return "";
  const parts = window.location.pathname.split("/").filter(Boolean);
  return decodeURIComponent(parts[index - 1] ?? "");
}
