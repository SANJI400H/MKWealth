/**
 * Branded PDF reports for the calculators and the True Cost worksheet.
 * Built in the visitor's browser: nothing they type is sent anywhere.
 * jsPDF is only downloaded when someone asks for a report.
 */

import type { jsPDF } from "jspdf";

export type ReportRow = { label: string; value: string; strong?: boolean };

export type ReportSection =
  | { type: "rows"; title: string; rows: ReportRow[] }
  | { type: "table"; title: string; columns: string[]; rows: string[][] }
  | { type: "checklist"; title: string; items: string[] };

export type Report = {
  /** Also the file name and the campaign tag on the booking link. */
  slug: string;
  title: string;
  intro: string;
  highlights?: { label: string; value: string }[];
  sections: ReportSection[];
  notes?: string[];
};

export type ReportBrand = {
  name: string;
  role: string;
  company: string;
  siteUrl: string;
  disclaimer: string;
};

export type ReportAssets = {
  /** Base64 TTF. Without them the report falls back to Helvetica. */
  regular?: string;
  bold?: string;
  /** Data URL. */
  logo?: string;
};

const MAROON: [number, number, number] = [104, 26, 43];
const INK: [number, number, number] = [17, 17, 17];
const MUTED: [number, number, number] = [92, 92, 92];
const LINE: [number, number, number] = [222, 222, 222];
const SURFACE: [number, number, number] = [247, 246, 244];

const PAGE_W = 210;
const PAGE_H = 297;
const M = 18;
const W = PAGE_W - M * 2;
const BOTTOM = PAGE_H - 26;

export function reportBookingUrl(siteUrl: string, slug: string) {
  return `${siteUrl}/strategy-session?utm_source=report&utm_medium=pdf&utm_campaign=${encodeURIComponent(slug)}`;
}

/** Draws the report into an empty A4 document. */
export function drawReport(doc: jsPDF, report: Report, brand: ReportBrand, assets: ReportAssets = {}, date = new Date()) {
  let family = "helvetica";
  if (assets.regular && assets.bold) {
    doc.addFileToVFS("report-regular.ttf", assets.regular);
    doc.addFont("report-regular.ttf", "Report", "normal");
    doc.addFileToVFS("report-bold.ttf", assets.bold);
    doc.addFont("report-bold.ttf", "Report", "bold");
    family = "Report";
  }

  const text = (
    value: string | string[],
    x: number,
    y: number,
    opts: { size?: number; bold?: boolean; color?: [number, number, number]; align?: "left" | "right" } = {},
  ) => {
    doc.setFont(family, opts.bold ? "bold" : "normal");
    doc.setFontSize(opts.size ?? 9.5);
    doc.setTextColor(...(opts.color ?? INK));
    doc.text(value, x, y, { align: opts.align ?? "left" });
  };
  const wrap = (value: string, width: number, size: number, bold = false): string[] => {
    doc.setFont(family, bold ? "bold" : "normal");
    doc.setFontSize(size);
    return doc.splitTextToSize(value, width) as string[];
  };
  const rule = (y: number) => {
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(M, y, PAGE_W - M, y);
  };

  // Header band
  doc.setFillColor(...MAROON);
  doc.rect(0, 0, PAGE_W, 30, "F");
  if (assets.logo) doc.addImage(assets.logo, "PNG", M, 7.5, 20.3, 15);
  text(brand.name, PAGE_W - M, 14, { size: 12, bold: true, color: [255, 255, 255], align: "right" });
  text(`${brand.role} · In partnership with ${brand.company}`, PAGE_W - M, 20, {
    size: 8,
    color: [255, 255, 255],
    align: "right",
  });

  let y = 46;
  const need = (height: number) => {
    if (y + height <= BOTTOM) return false;
    doc.addPage();
    y = 22;
    return true;
  };

  const title = wrap(report.title, W, 20, true);
  text(title, M, y, { size: 20, bold: true });
  y += title.length * 8.5;
  const when = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const intro = wrap(`${when}. ${report.intro}`, W, 9.5);
  text(intro, M, y, { color: MUTED });
  y += intro.length * 4.8 + 4;

  if (report.highlights?.length) {
    const gap = 4;
    const boxW = (W - gap * (report.highlights.length - 1)) / report.highlights.length;
    report.highlights.forEach((item, i) => {
      const x = M + i * (boxW + gap);
      doc.setFillColor(...SURFACE);
      doc.rect(x, y, boxW, 20, "F");
      doc.setFillColor(...MAROON);
      doc.rect(x, y, 0.9, 20, "F");
      text(item.label, x + 5, y + 7, { size: 8, color: MUTED });
      text(item.value, x + 5, y + 15, { size: 14, bold: true });
    });
    y += 30;
  }

  for (const section of report.sections) {
    need(20);
    y += 2;
    text(section.title, M, y, { size: 11.5, bold: true, color: MAROON });
    y += 3;

    if (section.type === "rows") {
      for (const row of section.rows) {
        const label = wrap(row.label, W - 55, 9.5, row.strong);
        const height = label.length * 4.6 + 2.6;
        need(height);
        rule(y);
        text(label, M, y + 4.8, { bold: row.strong, color: row.strong ? INK : MUTED });
        text(row.value, PAGE_W - M, y + 4.8, { bold: row.strong, align: "right" });
        y += height;
      }
    } else if (section.type === "table") {
      const colW = W / section.columns.length;
      const header = () => {
        doc.setFillColor(...SURFACE);
        doc.rect(M, y, W, 7, "F");
        section.columns.forEach((name, i) =>
          i === 0
            ? text(name, M + 2, y + 4.8, { size: 8.5, bold: true })
            : text(name, M + colW * (i + 1) - 2, y + 4.8, { size: 8.5, bold: true, align: "right" }),
        );
        y += 7;
      };
      header();
      for (const row of section.rows) {
        const first = wrap(row[0], colW - 3, 8.5);
        const height = first.length * 4.1 + 1.9;
        if (need(height)) header();
        text(first, M + 2, y + 4.2, { size: 8.5 });
        row.slice(1).forEach((cell, i) => text(cell, M + colW * (i + 2) - 2, y + 4.2, { size: 8.5, align: "right" }));
        y += height;
        rule(y);
      }
    } else {
      y += 2;
      for (const item of section.items) {
        const lines = wrap(item, W - 9, 10);
        const height = lines.length * 5 + 3;
        need(height);
        doc.setDrawColor(...MAROON);
        doc.setLineWidth(0.35);
        doc.rect(M, y, 4, 4);
        text(lines, M + 9, y + 3.4, { size: 10 });
        y += height;
      }
    }
    y += 7;
  }

  if (report.notes?.length) {
    for (const note of report.notes) {
      const lines = wrap(note, W, 8);
      need(lines.length * 4 + 2);
      text(lines, M, y, { size: 8, color: MUTED });
      y += lines.length * 4 + 2;
    }
    y += 1;
  }

  // Booking box
  need(22);
  const url = reportBookingUrl(brand.siteUrl, report.slug);
  doc.setFillColor(...MAROON);
  doc.rect(M, y, W, 22, "F");
  text(`Go through this with ${brand.name}`, M + 6, y + 9, { size: 12, bold: true, color: [255, 255, 255] });
  text(`Free 30-minute session on Google Meet: ${brand.siteUrl.replace(/^https?:\/\//, "")}/strategy-session`, M + 6, y + 15.5, {
    size: 9,
    color: [255, 255, 255],
  });
  doc.link(M, y, W, 22, { url });

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    rule(PAGE_H - 19);
    const lines = wrap(brand.disclaimer, W - 28, 7);
    text(lines.slice(0, 3), M, PAGE_H - 14.5, { size: 7, color: MUTED });
    text(`Page ${page} of ${pages}`, PAGE_W - M, PAGE_H - 14.5, { size: 7, color: MUTED, align: "right" });
  }

  doc.setProperties({ title: report.title, author: brand.name, subject: "Property report" });
  return doc;
}

async function loadBase64(path: string): Promise<string | undefined> {
  try {
    const res = await fetch(path);
    if (!res.ok) return undefined;
    const bytes = new Uint8Array(await res.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(binary);
  } catch {
    return undefined;
  }
}

export async function downloadReport(report: Report, brand: ReportBrand) {
  const [{ jsPDF: JsPdf }, regular, bold, logo] = await Promise.all([
    import("jspdf"),
    loadBase64("/fonts/report-regular.ttf"),
    loadBase64("/fonts/report-bold.ttf"),
    loadBase64("/images/mk-logo-report.png"),
  ]);
  const doc = new JsPdf({ unit: "mm", format: "a4", compress: true });
  drawReport(doc, report, brand, { regular, bold, logo: logo && `data:image/png;base64,${logo}` });
  await doc.save(`morgan-kaiser-${report.slug}.pdf`, { returnPromise: true });
}
