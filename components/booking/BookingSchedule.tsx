"use client";

import WhatsAppLink from "@/components/ui/WhatsAppLink";
import { BOOKING_URL } from "@/lib/site-config";

const WHATSAPP_MESSAGE = "Hi Morgan, I shared my details for a strategy session and would like to request a time.";

/** Last step of the session form: the visitor picks a time and Google confirms the booking at once. */
export default function BookingSchedule() {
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
    <div className="text-center">
      <a href={BOOKING_URL} className="btn-primary w-full justify-center">
        Open Morgan&apos;s calendar
      </a>
      <WhatsAppLink
        message={WHATSAPP_MESSAGE}
        className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-ink hover:text-maroon"
      >
        No time suits you? Ask for another
      </WhatsAppLink>
    </div>
  );
}
