import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { NEWSLETTER_NAME } from "@/lib/newsletter";

export const metadata: Metadata = pageMetadata({
  title: "Confirm your subscription | Morgan Kaiser",
  description: "Confirm your subscription to Morgan Kaiser's monthly UAE market report.",
  path: "/newsletter/confirm",
  noIndex: true,
});

type Props = { searchParams: Promise<{ token?: string; status?: string }> };

export default async function NewsletterConfirmPage(props: Props) {
  const { token, status } = await props.searchParams;

  return (
    <main className="page-shell">
      <section className="mx-auto max-w-xl py-16 text-center">
        <p className="eyebrow">Market report</p>
        {status === "confirmed" ? (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">You&apos;re subscribed.</h1>
            <p className="mt-4 text-lg text-ink-muted">
              The next report arrives at the start of the month. Want a plan for your own capital before then?
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/strategy-session" className="btn-primary justify-center">
                Book Your Free Session
              </Link>
              <Link href="/" className="btn-ghost-dark justify-center">
                Back to the website
              </Link>
            </div>
          </>
        ) : status === "error" ? (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">Something went wrong.</h1>
            <p className="mt-4 text-lg text-ink-muted">
              We couldn&apos;t confirm your subscription just now. Open the link in your email again in a few minutes.
            </p>
          </>
        ) : status === "invalid" || !token ? (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">This link has expired.</h1>
            <p className="mt-4 text-lg text-ink-muted">
              Confirmation links work for 7 days. Sign up again and we&apos;ll send a fresh one.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href="/market-report" className="btn-primary justify-center">
                Sign up again
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink">Confirm your subscription</h1>
            <p className="mt-4 text-lg text-ink-muted">One click and you&apos;re on {NEWSLETTER_NAME}.</p>
            <form method="post" action="/api/newsletter/confirm" className="mt-8 flex justify-center">
              <input type="hidden" name="token" value={token} />
              <button type="submit" className="btn-primary justify-center">
                Confirm my subscription
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
