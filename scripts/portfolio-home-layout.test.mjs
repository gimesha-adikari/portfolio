import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";

const source = (path) => readFile(fileURLToPath(new globalThis.URL(`../${path}`, import.meta.url)), "utf8");

test("hero text column stops short of the decorative boundary graphic at xl", async () => {
    const [hero, globals] = await Promise.all([source("components/HomepageHero.tsx"), source("app/globals.css")]);
    assert.match(hero, /md:text-6xl xl:max-w-\[44rem\]/);
    assert.match(hero, /md:text-xl xl:max-w-\[38rem\]/);
    // The graphic stays decorative, behind content, and is hidden below xl.
    assert.match(globals, /\.homepage-hero__visual \{[^}]*z-index: 0;[^}]*pointer-events: none;/s);
    assert.match(globals, /\.homepage-hero__content \{[^}]*z-index: 1;/s);
    assert.match(globals, /@media \(max-width: 1279px\) \{\s*\.homepage-hero__visual \{\s*display: none;/);
});

test("featured systems render the first record as a lead card and the rest as a two-column row", async () => {
    const [home, card] = await Promise.all([source("app/page.tsx"), source("components/PortfolioProjectCard.tsx")]);
    assert.match(home, /featured\.slice\(0, 1\)\.map/);
    assert.match(home, /variant="homepage" lead/);
    assert.match(home, /featured\.slice\(1\)\.map/);
    assert.match(home, /homepage-featured__row grid gap-6 md:grid-cols-2/);
    assert.doesNotMatch(home, /lg:grid-cols-3/);
    // Lead layout is desktop-only; same fields and one link per card.
    assert.match(card, /lead\?: boolean/);
    assert.match(card, /lg:grid-cols-\[minmax\(0,5fr\)_minmax\(0,6fr\)\]/);
    assert.match(card, /project\.problem/);
    assert.match(card, /project\.architecture\[0\]\?\.boundary/);
    assert.equal((card.match(/<Link/g) ?? []).length, 1);
});

test("How I build uses a two-column desktop layout that collapses on mobile", async () => {
    const [evidence, globals] = await Promise.all([
        source("components/HomepageEngineeringEvidence.tsx"),
        source("app/globals.css"),
    ]);
    assert.match(evidence, /homepage-engineering-evidence__layout/);
    assert.match(globals, /@media \(min-width: 1024px\) \{\s*\.homepage-engineering-evidence__layout \{\s*display: grid;\s*grid-template-columns: minmax\(0, 4fr\) minmax\(0, 7fr\);/);
    assert.doesNotMatch(globals, /repeat\(3, minmax\(0, 1fr\)\);\s*\}\s*\.homepage-engineering-evidence__grid::before/);
});

test("homepage section spacing and tap targets stay intact", async () => {
    const [home, globals, card] = await Promise.all([
        source("app/page.tsx"),
        source("app/globals.css"),
        source("components/PortfolioProjectCard.tsx"),
    ]);
    assert.match(globals, /\.homepage-section \{\s*padding-block: clamp\(28px, 4\.5vw, 56px\);/);
    assert.match(home, /inline-flex min-h-11 shrink-0 items-center/);
    assert.match(home, /focus-visible:ring-2 focus-visible:ring-\[var\(--accent\)\]/);
    assert.ok(card.length > 0);
});
