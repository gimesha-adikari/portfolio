import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { formatActivityDate, summarizeActivity } from "../lib/github-activity.ts";
import { getExternalDemos, humanizeDemoName } from "../lib/homepage-content.ts";

const push = (id, repo, at, messages) => ({
    id,
    type: "PushEvent",
    created_at: at,
    repo: { name: repo },
    payload: { commits: messages?.map((message) => ({ message })) },
});

test("activity collapses same repo and day, surfacing real commit subjects", () => {
    const entries = summarizeActivity([
        push("1", "me/app", "2026-03-04T18:00:00Z", ["Fix queue retry\n\nbody"]),
        push("2", "me/app", "2026-03-04T09:00:00Z", ["Add worker health check", "Fix queue retry"]),
        push("3", "me/other", "2026-03-04T08:00:00Z", ["Initial import"]),
    ]);
    assert.equal(entries.length, 2);
    assert.deepEqual(entries[0].commitMessages, ["Fix queue retry", "Add worker health check"]);
    assert.equal(entries[0].createdAt, "2026-03-04T18:00:00Z");
});

test("activity does not collapse different days and degrades without commit data", () => {
    const entries = summarizeActivity([
        push("1", "me/app", "2026-03-05T10:00:00Z"),
        push("2", "me/app", "2026-03-04T10:00:00Z"),
    ]);
    assert.equal(entries.length, 2);
    assert.deepEqual(entries[0].commitMessages, []);
    assert.match(entries[0].summary, /Pushed commits to/);
    assert.deepEqual(summarizeActivity([]), []);
});

test("activity dates include the year and ignore server timezone", () => {
    assert.equal(formatActivityDate("2026-03-04T23:30:00Z"), "Mar 4, 2026");
    assert.equal(formatActivityDate("nope"), "");
});

test("external demos drop self links and use readable labels", () => {
    const demos = getExternalDemos(
        [
            { name: "portfolio", description: null, homepage: "https://www.gimesha.com" },
            { name: "site", description: null, homepage: "https://gimesha.com/x" },
            { name: "entrelis.com", description: "Shop", homepage: "https://entrelis.com" },
            { name: "ignored", description: null, homepage: "javascript:alert(1)" },
            { name: "featured", description: null, homepage: "https://f.example" },
        ],
        new Set(["featured"]),
        "https://www.gimesha.com",
    );
    assert.deepEqual(demos.map((demo) => demo.label), ["Entrelis"]);
    assert.equal(humanizeDemoName("my-cool_app"), "My Cool App");
});

test("homepage keeps one CTA per destination pair and the CV download", async () => {
    const [page, hero] = await Promise.all([
        readFile(new globalThis.URL("../app/page.tsx", import.meta.url), "utf8"),
        readFile(new globalThis.URL("../components/HomepageHero.tsx", import.meta.url), "utf8"),
    ]);
    assert.match(hero, /siteConfig\.cvPath/);
    assert.doesNotMatch(page, /Browse selected work/);
    assert.doesNotMatch(page, /toLocaleDateString/);
});

test("activity is sorted newest-first even when input order or merging disagrees", () => {
    const entries = summarizeActivity([
        push("1", "me/a", "2026-11-28T10:00:00Z", ["older"]),
        push("2", "me/b", "2026-11-29T10:00:00Z", ["newer"]),
        push("3", "me/a", "2026-11-30T10:00:00Z", ["newest"]),
    ]);
    assert.deepEqual(entries.map((entry) => entry.createdAt), [
        "2026-11-30T10:00:00Z",
        "2026-11-29T10:00:00Z",
        "2026-11-28T10:00:00Z",
    ]);
});
