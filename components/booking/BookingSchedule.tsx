"use client";

import CalendlyInline from "@/components/booking/CalendlyInline";
import WhatsAppLink from "@/components/ui/WhatsAppLink";
import { isCalendlyUrl } from "@/lib/booking";
import { BOOKING_URL } from "@/lib/site-config";

const WHATSAPP_MESSAGE = "Hi Morgan, I shared my details for a strategy session and would like to request a time.";

type Props = { name: string; email: string; booked: boolean; onBooked: () => void };

/** Last step of the session form: the visitor picks a time and the booking is confirmed at once. */
export default function BookingSchedule({ name, email, booked, onBooked }: Props) {
  if (!BOOKING_URL) {
    return (
      <div className="rounded-md border border-line bg-surface px-4 py-4">
        {process.env.NODE_ENV === "development" ? (
          <p className="text-sm font-medium text-maroon">
            TODO: set NEXT_PUBLIC_BOOKING_URL. The appointment calendar is empty in this environment.
          </p>
        ) : null}
        <p className="mt-2 text-sm text-ink-muted">
          The live calendar is not available right now. Request a time and Morgan will reply with options.
        </p>
        <WhatsAppLink message={WHATSAPP_MESSAGE} className="btn-primary mt-4 inline-flex">
          Request a time
        </WhatsAppLink>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-line bg-paper">
      {isCalendlyUrl(BOOKING_URL) ? (
        <CalendlyInline url={BOOKING_URL} name={name} email={email} onBooked={onBooked} />
      ) : (
        <iframe
          title="Book a 30 minute strategy session"
          src={BOOKING_URL}
          className="h-[640px] w-full bg-paper"
          loading="lazy"
        />
      )}
      {booked ? null : (
        <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-maroon hover:underline"
          >
            Open the calendar in a new tab
          </a>
          <WhatsAppLink message={WHATSAPP_MESSAGE} className="text-sm font-semibold text-ink hover:text-maroon">
            No time suits you? Ask for another
          </WhatsAppLink>
        </div>
      )}
    </div>
  );
}
