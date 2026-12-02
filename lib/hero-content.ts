import type { PortfolioProject } from "./portfolio-projects.ts";

export type HeroActiveSystem = {
    slug: string;
    title: string;
    href: string;
};

export type HeroStackChip = {
    name: string;
    /** Iconify class when a tabler icon exists for the technology; chips fall back to text only. */
    icon?: string;
};

export const HERO_STACK_LIMIT = 8;

/**
 * Languages and frameworks eligible for the hero chips, in display priority order.
 * Names must match the technology strings in the curated project records exactly;
 * a technology that no project record lists is never rendered. Icon classes are
 * written out literally so Tailwind can detect them.
 */
const heroStackCatalog: readonly HeroStackChip[] = [
    { name: "Rust", icon: "icon-[tabler--brand-rust]" },
    { name: "Go", icon: "icon-[tabler--brand-golang]" },
    { name: "Java" },
    { name: "Kotlin", icon: "icon-[tabler--brand-kotlin]" },
    { name: "TypeScript", icon: "icon-[tabler--brand-typescript]" },
    { name: "Python", icon: "icon-[tabler--brand-python]" },
    { name: "Next.js", icon: "icon-[tabler--brand-nextjs]" },
    { name: "FastAPI" },
    { name: "Spring Boot" },
    { name: "React", icon: "icon-[tabler--brand-react]" },
];

function isActiveFeatured(project: PortfolioProject) {
    return project.status === "active" && project.featured;
}

/** Active, featured portfolio projects in curated order, for the hero status line. */
export function getHeroActiveSystems(projects: readonly PortfolioProject[]): HeroActiveSystem[] {
    return projects
        .filter(isActiveFeatured)
        .sort((a, b) => a.order - b.order)
        .map((project) => ({ slug: project.slug, title: project.title, href: `/projects/${project.slug}` }));
}

/** Deduplicated stack chips drawn from the architecture technologies of active, featured projects. */
export function getHeroStackChips(
    projects: readonly PortfolioProject[],
    limit = HERO_STACK_LIMIT,
): HeroStackChip[] {
    const listed = new Set(
        projects
            .filter(isActiveFeatured)
            .flatMap((project) => project.architecture.flatMap((block) => block.technologies)),
    );
    return heroStackCatalog.filter((chip) => listed.has(chip.name)).slice(0, limit);
}
