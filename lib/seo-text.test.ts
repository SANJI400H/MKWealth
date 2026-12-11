import assert from "node:assert/strict";
import test from "node:test";
import { catalogueProjects } from "../content/invest-catalogue.ts";
import { buildTitle, clampDescription, projectSeo } from "./seo-text.ts";

test("descriptions stop at whole sentences and never exceed the limit", () => {
  assert.equal(clampDescription(["One", "Two."], 20), "One. Two.");
  assert.equal(clampDescription(["Short.", "x".repeat(200)]), "Short.");
  const skipped = clampDescription(["A.", "b ".repeat(100), "C."], 160);
  assert.ok(skipped.startsWith("A. C. b b") && skipped.endsWith("…") && skipped.length <= 160, skipped);
  assert.ok(clampDescription(["word ".repeat(60)]).length <= 158);
});

test("titles drop middle parts to stay short", () => {
  assert.equal(buildTitle("A", "B"), "A | B | Morgan Kaiser");
  assert.equal(buildTitle("x".repeat(40), "Off-Plan Abu Dhabi"), `${"x".repeat(40)} | Morgan Kaiser`);
});

test("every project gets a specific snippet within limits", () => {
  for (const project of catalogueProjects) {
    const { title, description } = projectSeo(project);
    assert.ok(title.startsWith(project.name), title);
    assert.ok(description.length >= 70 && description.length <= 158, `${project.slug}: ${description.length}`);
  }
});
