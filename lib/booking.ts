/** True for a Calendly link, which can be shown with the visitor's name and email filled in. */
export function isCalendlyUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "calendly.com" || url.hostname === "www.calendly.com");
  } catch {
    return false;
  }
}

/** The visitor has already read what the session is, so Calendly's own summary panel is hidden. */
export function calendlyEmbedUrl(value: string): string {
  const url = new URL(value);
  url.searchParams.set("hide_event_type_details", "1");
  return url.toString();
}

const CALENDLY_ORIGIN = "https://calendly.com";

/** The name of a message Calendly sent to the page, or "" for anything not sent by Calendly. */
export function calendlyEvent(origin: string, data: unknown): string {
  if (origin !== CALENDLY_ORIGIN || typeof data !== "object" || data === null) return "";
  const { event } = data as { event?: unknown };
  return typeof event === "string" && event.startsWith("calendly.") ? event : "";
}
