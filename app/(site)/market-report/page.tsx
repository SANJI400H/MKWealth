import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import NewsletterSignup from "@/components/forms/NewsletterSignup";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Monthly UAE Property Market Report | Morgan Kaiser",
  description:
    "Free monthly email from Morgan Kaiser: Dubai, Abu Dhabi and Ras Al Khaimah prices, launches, yields and payment plans, read with an investor's eye.",
  path: "/market-report",
});

const inside = [
  {
    title: "What moved",
    body: "The price and rent shifts that matter across Dubai, Abu Dhabi and Ras Al Khaimah, without the noise.",
  },
  {
    title: "Launches worth a look",
    body: "New off-plan releases and the payment plans behind them, with what to check before you reserve.",
  },
  {
    title: "The real numbers",
    body: "Gross versus net yield, buying costs and service charges, worked through on live examples.",
  },
  {
    title: "Morgan's read",
    body: "Where he would and wouldn't put capital this month, and why.",
  },
];

export default function MarketReportPage() {
  return (
    <main className="page-shell">
      <div className="flex justify-center">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Market report", path: "/market-report" },
          ]}
        />
      </div>

      <section className="relative mt-8 overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br from-[#f7f3ef] via-paper to-[#efe6df] px-6 py-12 text-center sm:px-10 sm:py-16">
        <p className="eyebrow">Free monthly report</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.08] text-ink sm:text-5xl">
          The UAE property numbers,
          <br />
          once a month.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-muted">
          Morgan Kaiser&apos;s monthly market report for international investors. Five minutes to read, and you
          know what changed and what it means for your capital.
        </p>
        <div className="mx-auto mt-10 w-full max-w-xl text-left">
          <NewsletterSignup source="market-report" showName />
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-4xl">
        <h2 className="text-center font-display text-3xl font-bold text-ink">What&apos;s in each report</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {inside.map((item) => (
            <div key={item.title} className="rounded-2xl border border-ink/10 bg-paper p-6">
              <h3 className="font-display text-xl font-bold text-ink">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-2xl border-t border-line pt-10 text-center">
        <h2 className="font-display text-2xl font-bold text-ink">Rather talk it through?</h2>
        <p className="mt-3 text-ink-muted">
          The strategy session is free and takes 30 minutes. Morgan starts with what your capital needs to achieve.
        </p>
        <div className="mt-6 flex justify-center">
          <Link href="/strategy-session" className="btn-primary justify-center">
            Book your free session
          </Link>
        </div>
      </section>
    </main>
  );
}
