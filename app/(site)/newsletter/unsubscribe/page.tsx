import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { NEWSLETTER_NAME } from "@/lib/newsletter";

export const metadata: Metadata = pageMetadata({
  title: "Unsubscribe | Morgan Kaiser",
  description: "Unsubscribe from Morgan Kaiser's monthly UAE market report.",
  path: "/newsletter/unsubscribe",
  noIndex: true,
});

type Props = { searchParams: Promise<{ token?: string; status?: string }> };

export default async function NewsletterUnsubscribePage(props: Props) {
  const { token, status } = await props.searchParams;

  return (
    <main className="page-shell">
      <section className="mx-auto max-w-xl py-16 text-center">
        <p className="eyebrow">Market report</p>
        {status === "done" ? (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">You&apos;re unsubscribed.</h1>
            <p className="mt-4 text-lg text-ink-muted">You won&apos;t receive the market report any more.</p>
            <div className="mt-8 flex justify-center">
              <Link href="/" className="btn-ghost-dark justify-center">
                Back to the website
              </Link>
            </div>
          </>
        ) : status === "invalid" || !token ? (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">This link doesn&apos;t work.</h1>
            <p className="mt-4 text-lg text-ink-muted">
              Use the unsubscribe link in the most recent email, or reply to it and Morgan&apos;s team will remove you.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">Unsubscribe?</h1>
            <p className="mt-4 text-lg text-ink-muted">You&apos;ll stop receiving {NEWSLETTER_NAME}.</p>
            <form method="post" action="/api/newsletter/unsubscribe" className="mt-8 flex justify-center">
              <input type="hidden" name="token" value={token} />
              <button type="submit" className="btn-primary justify-center">
                Unsubscribe
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
