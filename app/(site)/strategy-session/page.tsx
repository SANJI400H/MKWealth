import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StrategySessionForm from "@/components/forms/StrategySessionForm";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
  title: "Free 30-Minute Property Strategy Session | Morgan Kaiser",
  description:
    "Book a free 30-minute UAE property strategy session with Morgan Kaiser on Google Meet. Leave with a clear view of market, budget and structure before any property.",
  path: "/strategy-session",
});

const outcomes = [
  "Whether the UAE, and which emirate, fits what your capital needs to achieve",
  "A realistic budget once fees, service charges and financing are counted",
  "Off-plan, resale or ready: which route suits your timeline and risk",
  "What to do next, with or without Morgan",
];

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. The session is free and there is no obligation to buy anything or to work with Morgan afterwards.",
  },
  {
    q: "Do I need to be in the UAE?",
    a: "No. Sessions run on Google Meet, so you can join from anywhere.",
  },
  {
    q: "How do I get the meeting link?",
    a: "Pick a time and your session is booked straight away. The Google Meet link is sent to your email.",
  },
  {
    q: "Will I be pushed into a property?",
    a: "No. The session is about strategy first. Properties only come up once the plan is clear, and only if one fits.",
  },
];

const steps = [
  {
    n: "01",
    title: "Your vision",
    body: "What are you trying to accomplish with UAE property?",
  },
  {
    n: "02",
    title: "Your investment profile",
    body: "Available capital, existing property exposure, investment objective, risk tolerance, leverage tolerance, preferred market, and holding period.",
  },
  {
    n: "03",
    title: "Your strategy",
    body: "Which market, property type, acquisition structure and investment approach may fit those objectives.",
  },
  {
    n: "04",
    title: "The property",
    body: "Only after the strategy is clear do we begin evaluating individual opportunities.",
  },
];

export default function StrategySessionPage() {
  return (
    <>
      <main className="page-shell">
        <div className="flex justify-center">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Work With Morgan", path: "/work-with-morgan" },
              { name: "Strategy Session", path: "/strategy-session" },
            ]}
          />
        </div>

        <section className="relative mt-8 overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br from-[#f7f3ef] via-paper to-[#efe6df] px-6 py-10 text-center sm:px-10 sm:py-14">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-maroon/[0.07] blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-ink/[0.04] blur-3xl"
          />

          <p className="eyebrow relative">Strategy session</p>
          <h1 className="relative mx-auto mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.08] text-ink sm:text-5xl">
            Your free 30-minute
            <br />
            property strategy session
          </h1>
          <p className="relative mx-auto mt-5 max-w-2xl text-lg text-ink-muted">
            One conversation with Morgan about what your capital needs to achieve, before any brochure. Tap your
            budget, add your details and pick a time.
          </p>
          <ul className="relative mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2 text-sm font-semibold text-ink">
            {["Free", "30 minutes", "Google Meet", "No obligation"].map((tag) => (
              <li key={tag} className="rounded-full border border-ink/15 bg-paper/70 px-4 py-1.5">
                {tag}
              </li>
            ))}
          </ul>

          <div className="relative mx-auto mt-10 flex w-full max-w-lg justify-center">
            <StrategySessionForm />
          </div>
        </section>

        <section className="mx-auto mt-14 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-ink">What you leave with</h2>
          <ul className="mt-6 space-y-3 text-left">
            {outcomes.map((item) => (
              <li key={item} className="flex gap-3 rounded-xl border border-ink/10 bg-paper px-5 py-4 text-ink">
                <span aria-hidden className="mt-0.5 text-maroon">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <h2 className="mt-16 text-center font-display text-3xl font-bold text-ink">How Morgan runs the session</h2>
        <ol className="mx-auto mt-8 max-w-2xl space-y-10 text-center">
          {steps.map((s) => (
            <li key={s.n} className="border-t border-silver pt-8">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-maroon">{s.n}</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">{s.title}</h2>
              <p className="mx-auto mt-3 max-w-xl text-ink-muted leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>

        <section className="mt-14 border-t border-line pt-10 text-center">
          <h2 className="font-display text-2xl font-bold text-ink">Questions</h2>
          <dl className="mx-auto mt-6 max-w-2xl space-y-6 text-left">
            {faqs.map((f) => (
              <div key={f.q} className="border-b border-line pb-5">
                <dt className="font-display text-lg font-bold text-ink">{f.q}</dt>
                <dd className="mt-2 leading-relaxed text-ink-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex justify-center">
            <a href={siteConfig.clientPortalUrl} className="btn-ghost-dark w-full justify-center sm:w-auto">
              Client Portal
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
