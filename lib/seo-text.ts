/**
 * Search snippets built from the content files, so every page gets a specific
 * title (≤ 60 characters where possible) and description (≤ 160 characters).
 */

import type { CatalogueProject, ShelfId } from "@/content/invest-catalogue";

const BRAND = "Morgan Kaiser";
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 158;

/** Joins the sentences that fit within `max`, in order; tops up a thin result with a trimmed sentence. */
export function clampDescription(sentences: Array<string | undefined | null>, max = DESCRIPTION_MAX): string {
  const parts = sentences
    .map((s) => (s ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`));
  let out = "";
  for (const part of parts) {
    const next = out ? `${out} ${part}` : part;
    if (next.length <= max) {
      out = next;
      continue;
    }
    if (!out) {
      const cut = part.slice(0, max - 1);
      out = `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[,;:\s]+$/, "")}…`;
    }
    // Too long: skip it and try the next, shorter sentence.
  }
  if (out.length < 100) {
    // Still thin: finish with a trimmed piece of the first sentence that did not fit.
    const rest = parts.find((p) => !out.includes(p));
    const room = max - out.length - 2;
    const cut = rest?.slice(0, room) ?? "";
    if (room > 40 && cut.lastIndexOf(" ") > 20) {
      out = `${out} ${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
    }
  }
  return out;
}

/** "A | B | Morgan Kaiser", dropping middle parts while the title is too long. */
export function buildTitle(...parts: string[]): string {
  const middle = parts.filter(Boolean);
  while (middle.length > 1 && [...middle, BRAND].join(" | ").length > TITLE_MAX) middle.pop();
  return [...middle, BRAND].join(" | ");
}

const SHELF_LABEL: Record<ShelfId, string> = {
  offplan: "Off-Plan",
  "offplan-resale": "Off-Plan Resale",
  commercial: "Commercial Offices",
  secondary: "Ready Homes",
};

function fact(project: CatalogueProject, label: string): string | undefined {
  return project.facts.find((f) => f.label === label)?.value?.trim() || undefined;
}

const DATE_START = /^(Q[1-4]\b|\d{4}\b|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b)/i;

function handoverSentence(value: string): string {
  const v = value.replace(/\s*\(.*\)$/, "");
  if (/handover/i.test(v)) return v.charAt(0).toUpperCase() + v.slice(1);
  return DATE_START.test(v) ? `Handover ${v}` : `Handover: ${v}`;
}

export function projectSeo(project: CatalogueProject): { title: string; description: string } {
  const emirate = fact(project, "Emirate");
  const developer = fact(project, "Developer");
  const location = fact(project, "Location");
  const priceFrom = fact(project, "Price from");
  const handover = fact(project, "Handover");
  const homes = project.shelf === "secondary" ? fact(project, "Homes on the list") : undefined;
  const shelf = SHELF_LABEL[project.shelf];

  // Skip the location when it only repeats the project name (community pages).
  const place = location && !location.toLowerCase().startsWith(project.name.toLowerCase()) ? location : undefined;
  const where = [place, emirate].filter(Boolean).join(", ");
  const lead = `${project.name}${developer ? ` by ${developer}` : ""}${where ? `, ${where}` : ""}`;

  return {
    title: buildTitle(project.name, emirate ? `${shelf} ${emirate}` : shelf),
    description: clampDescription([
      `${lead}: ${project.product.replace(/\.$/, "")}`,
      priceFrom ? `From ${priceFrom}` : undefined,
      handover ? handoverSentence(handover) : undefined,
      homes ? `${homes} ready ${homes === "1" ? "home" : "homes"} currently on the list` : undefined,
      project.shelf === "secondary"
        ? "Asking prices on request from Morgan Kaiser"
        : "Payment plan and numbers reviewed by Morgan Kaiser",
    ]),
  };
}
