/** "2026-12-19" → "19 ديسمبر 2026"; anything that is not an ISO date is returned as is. */
export function formatDate(value: string, locale: "ar" | "en"): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
