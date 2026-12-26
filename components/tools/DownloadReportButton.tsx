"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { regulatory } from "@/content/regulatory";
import { trackEvent } from "@/lib/analytics";
import type { Report } from "@/lib/report-pdf";
import { siteConfig } from "@/lib/site-config";

/** Saves the visitor's own figures as a branded PDF. No sign-up, and nothing they typed leaves the browser. */
export default function DownloadReportButton({
  build,
  label = "Download my report",
  className = "btn-ghost-dark w-full justify-center sm:w-auto",
}: {
  build: () => Report;
  label?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");

  async function handleClick() {
    setStatus("working");
    try {
      const report = build();
      const { downloadReport } = await import("@/lib/report-pdf");
      await downloadReport(report, {
        name: siteConfig.name,
        role: siteConfig.role,
        company: siteConfig.company,
        siteUrl: siteConfig.siteUrl,
        disclaimer: regulatory.disclaimerShort,
      });
      trackEvent("report_download", { report: report.slug });
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="w-full sm:w-auto print:hidden">
      <button type="button" onClick={handleClick} disabled={status === "working"} className={`${className} inline-flex items-center gap-2`}>
        <FileDown size={18} strokeWidth={1.75} aria-hidden />
        {status === "working" ? "Preparing…" : label}
      </button>
      {status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-maroon">
          The report could not be made. Please try again.
        </p>
      ) : null}
    </div>
  );
}
