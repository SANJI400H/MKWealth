import assert from "node:assert/strict";
import { test } from "node:test";
import { getInsightBySlug, getPublishedInsights, insights } from "../content/insights.ts";

test("draft articles stay hidden unless a local preview asks for them", () => {
  for (const draft of insights.filter((a) => a.status === "draft")) {
    assert.equal(getInsightBySlug(draft.slug), undefined);
    assert.ok(!getPublishedInsights().some((a) => a.slug === draft.slug));
  }
});

test("article addresses are unique and related articles exist", () => {
  const slugs = insights.map((a) => a.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const article of insights) {
    for (const slug of article.relatedSlugs ?? []) assert.ok(slugs.includes(slug), slug);
  }
});
