import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PaymentPlanCalculator from "@/components/calculators/PaymentPlanCalculator";
import { regulatory } from "@/content/regulatory";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Dubai Off-Plan Payment Plan Calculator | Morgan Kaiser",
  description:
    "See when each off-plan instalment is due and how much cash you need at booking, during construction and at handover for a Dubai property.",
  path: "/calculators/payment-plan",
});

export default async function PaymentPlanPage() {
  return (
    <>
      <main className="page-shell-wide">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Payment Plan", path: "/calculators/payment-plan" },
          ]}
        />
        <h1 className="mt-6 font-display text-4xl font-bold text-ink sm:text-5xl">
          Dubai Off-Plan Payment Plan Calculator
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-muted">
          Match SPA instalments to your liquidity.
        </p>
        <div className="mt-10">
          <PaymentPlanCalculator />
        </div>
        <p className="mt-10 max-w-3xl text-xs text-ink-muted">{regulatory.disclaimerShort}</p>
      </main>
    </>
  );
}
