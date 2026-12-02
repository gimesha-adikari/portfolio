import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { getHeroActiveSystems, getHeroStackChips } from "../lib/hero-content.ts";
import { getAllPortfolioProjects } from "../lib/portfolio-projects.ts";

const projects = getAllPortfolioProjects();
const activeFeatured = projects.filter((project) => project.status === "active" && project.featured);

test("status line lists exactly the active, featured project records in curated order", () => {
    const systems = getHeroActiveSystems(projects);
    assert.ok(systems.length > 0);
    assert.deepEqual(
        systems.map((system) => system.slug),
        [...activeFeatured].sort((a, b) => a.order - b.order).map((project) => project.slug),
    );
    for (const system of systems) {
        const record = projects.find((project) => project.slug === system.slug);
        assert.equal(system.title, record.title);
        assert.equal(system.href, `/projects/${system.slug}`);
    }
});

test("status line excludes non-featured and non-active projects", () => {
    const slugs = new Set(getHeroActiveSystems(projects).map((system) => system.slug));
    for (const project of projects) {
        if (project.status !== "active" || !project.featured) assert.ok(!slugs.has(project.slug), project.slug);
    }
    assert.deepEqual(getHeroActiveSystems([]), []);
});

test("stack chips come only from active featured records, deduplicated and capped", () => {
    const listed = new Set(activeFeatured.flatMap((project) => project.architecture.flatMap((block) => block.technologies)));
    const chips = getHeroStackChips(projects);
    assert.ok(chips.length > 0 && chips.length <= 8);
    assert.equal(new Set(chips.map((chip) => chip.name)).size, chips.length);
    for (const chip of chips) assert.ok(listed.has(chip.name), chip.name);
    assert.ok(getHeroStackChips(projects, 3).length <= 3);
    assert.deepEqual(getHeroStackChips([]), []);
});

test("stack chips ignore technologies that no active featured record lists", () => {
    const chips = getHeroStackChips(projects.filter((project) => !(project.status === "active" && project.featured)));
    assert.deepEqual(chips, []);
});

test("hero keeps one primary CTA, 44px targets, an avatar fallback and focus rings", async () => {
    const [hero, avatar] = await Promise.all([
        readFile(new globalThis.URL("../components/HomepageHero.tsx", import.meta.url), "utf8"),
        readFile(new globalThis.URL("../components/HeroAvatar.tsx", import.meta.url), "utf8"),
    ]);
    assert.equal((hero.match(/bg-\[var\(--accent\)\]/g) ?? []).length, 1);
    assert.doesNotMatch(hero, /min-h-(?:[0-9]|10)\b/);
    assert.match(hero, /focus-visible:ring-2/);
    assert.match(avatar, /onError/);
    assert.match(avatar, /alt=\{alt\}/);
});
