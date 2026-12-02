import Link from "next/link";
import { BoundarySignal } from "@/components/BoundarySignal";
import { HeroAvatar } from "@/components/HeroAvatar";
import type { HeroActiveSystem, HeroStackChip } from "@/lib/hero-content";
import { siteConfig } from "@/lib/siteConfig";

const avatarUrl = `${siteConfig.github}.png`;
const initials = `${siteConfig.givenName[0]}${siteConfig.familyName[0]}`;

export function HomepageHero({
    activeSystems,
    stack,
}: {
    activeSystems: readonly HeroActiveSystem[];
    stack: readonly HeroStackChip[];
}) {
    return (
        <section className="homepage-section homepage-hero" aria-labelledby="homepage-hero-title">
            <div className="container-xl mx-auto max-w-5xl homepage-hero__content">
                <div className="max-w-4xl space-y-7">
                    <div className="flex items-center gap-4">
                        <HeroAvatar src={avatarUrl} alt={`Portrait of ${siteConfig.name}`} initials={initials} />
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                            {siteConfig.name} · Systems and platform engineering
                        </p>
                    </div>

                    <h1 id="homepage-hero-title" className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[var(--fg)] md:text-6xl xl:max-w-[44rem]">
                        Building software systems with clear ownership boundaries.
                    </h1>

                    <p className="max-w-3xl text-base leading-relaxed text-[var(--muted)] md:text-xl xl:max-w-[38rem]">
                        I work across backend platforms, developer tooling, document-processing systems, and multi-client products—making state, service, and failure boundaries explicit.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                            href="/projects"
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                            <span className="icon-[tabler--layout-grid] size-4" aria-hidden />
                            View selected work
                        </Link>
                        <Link
                            href="/case-studies"
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                            <span className="icon-[tabler--book-2] size-4" aria-hidden />
                            Read engineering case studies
                        </Link>
                        <a
                            href={siteConfig.cvPath}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-[var(--muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                            <span className="icon-[tabler--file-cv] size-4" aria-hidden />
                            Download CV
                        </a>
                    </div>

                    {(activeSystems.length > 0 || stack.length > 0) && (
                        <div className="space-y-3 border-t border-[var(--border)] pt-5">
                            {activeSystems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-0 text-sm">
                                    <span className="text-[var(--muted)]">Active systems</span>
                                    <ul className="flex flex-wrap gap-x-5">
                                        {activeSystems.map((system) => (
                                            <li key={system.slug}>
                                                <Link
                                                    href={system.href}
                                                    className="inline-flex min-h-11 items-center rounded-md font-semibold text-[var(--fg)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                                                >
                                                    {system.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {stack.length > 0 && (
                                <ul aria-label="Technologies used in active systems" className="flex flex-wrap gap-2">
                                    {stack.map((chip) => (
                                        <li
                                            key={chip.name}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--fg)]"
                                        >
                                            {chip.icon && <span className={`${chip.icon} size-3.5 text-[var(--muted)]`} aria-hidden />}
                                            {chip.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <div className="homepage-hero__visual">
                <BoundarySignal />
            </div>
        </section>
    );
}
