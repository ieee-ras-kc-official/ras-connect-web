import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Use the project's compiler so this also works on Node builds without native TS support.
const source = readFileSync(new URL("../src/lib/event-management.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const compiledExports = {};
new Function("exports", compiled.outputText)(compiledExports);
const { selectEvents, eventPage } = compiledExports;

const chapters = [
  { slug: "host", name: "Host Chapter", college: "Example College", cluster: 15 },
  { slug: "peer", name: "Peer Chapter", college: "Other College", cluster: 7 },
];
const events = [
  { slug: "late-report", name: "Older workshop", chapterSlug: "host", status: "pending", date: "2026-01-01", createdAt: "2026-12-06T11:00:00Z", location: "Kerala" },
  { slug: "upcoming", name: "New workshop", chapterSlug: "peer", status: "verified", date: "2026-12-10", createdAt: "2026-12-01T00:00:00Z", location: "Online" },
  { slug: "today", name: "Today workshop", chapterSlug: "host", status: "rejected", date: "2026-12-06", createdAt: "2026-12-02T00:00:00Z", location: "Kerala" },
];
const defaults = { query: "", status: "all", chapter: "", cluster: "", period: "all", sort: "submitted-desc" };
const select = filters => selectEvents(events, chapters, { ...defaults, ...filters }, "2026-12-06").map(event => event.slug);

test("past events submitted late remain in the approval queue; submitted time differs from event date", () => {
  assert.deepEqual(select({ status: "pending" }), ["late-report"]);
  assert.equal(select({})[0], "late-report");
  assert.equal(select({ sort: "date-desc" })[0], "upcoming");
  assert.equal(events[0].slug, "late-report");
});
test("search matches college names and composes with chapter, cluster and date filters", () => {
  assert.deepEqual(select({ query: "  EXAMPLE COLLEGE ", cluster: "15", period: "past" }), ["late-report"]);
  assert.deepEqual(select({ chapter: "peer", cluster: "15" }), []);
  assert.deepEqual(select({ query: "online", status: "verified" }), ["upcoming"]);
});
test("today belongs to upcoming, never the past", () => {
  assert.deepEqual(select({ period: "upcoming", chapter: "host" }), ["today"]);
  assert.deepEqual(select({ period: "past" }), ["late-report"]);
});
test("all sort orders are deterministic without mutating source events", () => {
  const before = events.map(event => event.slug);
  assert.deepEqual(select({ sort: "submitted-asc" }), ["upcoming", "today", "late-report"]);
  assert.deepEqual(select({ sort: "date-asc" }), ["late-report", "today", "upcoming"]);
  assert.deepEqual(select({ sort: "name" }), ["upcoming", "late-report", "today"]);
  assert.deepEqual(events.map(event => event.slug), before);
});
test("approving the only event on the last page returns to the preceding page", () => {
  const rows = Array.from({ length: 9 }, (_, index) => index);
  assert.deepEqual(eventPage(rows, 2).rows, [8]);
  const afterApproval = eventPage(rows.slice(0, 8), 2);
  assert.equal(afterApproval.page, 1);
  assert.equal(afterApproval.rows.length, 8);
  assert.deepEqual(eventPage([], 5), { rows: [], page: 1, pages: 1, start: 0 });
});
