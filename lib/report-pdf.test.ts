import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { jsPDF } from "jspdf";
import { drawReport, reportBookingUrl, type Report } from "./report-pdf";

const brand = { name: "Morgan Kaiser", role: "Strategist", company: "Huspy", siteUrl: "https://www.example.com", disclaimer: "Not advice." };
const base: Report = {
  slug: "true-yield",
  title: "Rental yield report",
  intro: "Your figures.",
  highlights: [{ label: "Gross yield", value: "7.00%" }],
  sections: [{ type: "rows", title: "Result", rows: [{ label: "Net income", value: "AED 101,350", strong: true }] }],
};
const render = (report: Report, assets = {}) => drawReport(new jsPDF({ unit: "mm", format: "a4" }), report, brand, assets, new Date("2026-12-27"));

test("report holds the visitor's figures and the tracked booking link", () => {
  const out = render(base).output();
  for (const piece of ["7.00%", "AED 101,350", "Net income", "27 December 2026", "Page 1 of 1"]) assert.ok(out.includes(piece), piece);
  assert.ok(out.includes(reportBookingUrl(brand.siteUrl, "true-yield")));
});

test("a long table runs onto more pages and keeps every row", () => {
  const rows = Array.from({ length: 90 }, (_, i) => [`Row ${i + 1}`, `V${i + 1}`]);
  const doc = render({ ...base, sections: [{ type: "table", title: "Schedule", columns: ["Year", "Paid"], rows }] });
  assert.ok(doc.getNumberOfPages() > 1);
  const out = doc.output();
  for (const [a, b] of rows) assert.ok(out.includes(`(${a})`) && out.includes(`(${b})`), a);
});

test("the brand font and logo files load", () => {
  const b64 = (p: string) => readFileSync(p).toString("base64");
  const doc = render(base, {
    regular: b64("public/fonts/report-regular.ttf"),
    bold: b64("public/fonts/report-bold.ttf"),
    logo: `data:image/png;base64,${b64("public/images/mk-logo-report.png")}`,
  });
  assert.ok("Report" in doc.getFontList());
});
