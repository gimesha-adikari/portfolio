import type { CaseStudy } from "./case-studies";
import type { PortfolioProject } from "./portfolio-projects";

type HomepageCaseStudySelection = {
    slug: string;
    projectSlug: string;
    focus: string;
};

export type HomepageCaseStudy = {
    study: CaseStudy;
    project: PortfolioProject;
    focus: string;
};

export type HomepageEngineeringEvidence = {
    projectSlug: string;
    projectTitle: string;
    boundary: string;
    responsibility: string;
    decision: string;
    href: string;
};

const homepageCaseStudySelection: readonly HomepageCaseStudySelection[] = [
    {
        slug: "modular-document-platform",
        projectSlug: "platen-pdf",
        focus: "Platform architecture",
    },
    {
        slug: "pdf-edge-case-handling",
        projectSlug: "platen-pdf",
        focus: "Validation and failure handling",
    },
    {
        slug: "modular-kyc-architecture",
        projectSlug: "banking-platform",
        focus: "Cross-stack service boundaries",
    },
];

/**
 * Returns the portfolio-owned flagship records used by the homepage.
 * This is a selector over the canonical project model, not a second project source.
 */
export function getHomepageFlagshipProjects(
    projects: readonly PortfolioProject[],
): PortfolioProject[] {
    return [...projects]
        .filter((project) => project.featured)
        .sort((a, b) => a.order - b.order);
}

/**
 * Turns the first verified architecture and decision records into compact homepage evidence.
 */
export function getHomepageEngineeringEvidence(
    projects: readonly PortfolioProject[],
): HomepageEngineeringEvidence[] {
    return getHomepageFlagshipProjects(projects).flatMap((project) => {
        const architecture = project.architecture[0];
        const decision = project.decisions[0];
        if (!architecture || !decision) return [];

        return [{
            projectSlug: project.slug,
            projectTitle: project.title,
            boundary: architecture.boundary,
            responsibility: architecture.responsibility,
            decision: decision.decision,
            href: `/projects/${project.slug}`,
        }];
    });
}

/**
 * Selects a small, curated set of validated case studies and associates each with a project.
 */
export function getHomepageCaseStudies(
    studies: readonly CaseStudy[],
    projects: readonly PortfolioProject[],
): HomepageCaseStudy[] {
    const studiesBySlug = new Map(studies.map((study) => [study.slug, study]));
    const projectsBySlug = new Map(getHomepageFlagshipProjects(projects).map((project) => [project.slug, project]));

    return homepageCaseStudySelection.flatMap(({ slug, projectSlug, focus }) => {
        const study = studiesBySlug.get(slug);
        const project = projectsBySlug.get(projectSlug);
        if (!study || !project) return [];
        return [{ study, project, focus }];
    });
}

export type ExternalDemo = {
    key: string;
    label: string;
    href: string;
    host: string;
    description: string | null;
};

type DemoRepository = {
    name: string;
    fullName?: string;
    description: string | null;
    homepage?: string | null;
};

const DOMAIN_SUFFIX = /\.(?:github\.io|vercel\.app|netlify\.app|pages\.dev|com|net|org|io|dev|app|lk|xyz|co)$/i;

function normalizeHost(host: string) {
    return host.toLowerCase().replace(/^www\./, "");
}

/** "entrelis.com" -> "Entrelis", "gimesha-adikari.github.io" -> "Gimesha Adikari". */
export function humanizeDemoName(name: string) {
    const base = name.trim().replace(DOMAIN_SUFFIX, "");
    const words = base.split(/[-_.\s]+/).filter(Boolean);
    if (words.length === 0) return name;
    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

/**
 * External demo links for the homepage. Skips repositories already surfaced as
 * curated systems, links without a valid http(s) URL, and any link that points
 * back at this site.
 */
export function getExternalDemos(
    repos: readonly DemoRepository[],
    excludedRepoNames: ReadonlySet<string>,
    siteUrl: string,
    limit = 4,
): ExternalDemo[] {
    const ownHost = normalizeHost(new URL(siteUrl).host);
    const demos: ExternalDemo[] = [];
    const seenHosts = new Set<string>();

    for (const repo of repos) {
        if (excludedRepoNames.has(repo.name) || !repo.homepage) continue;

        let url: URL;
        try {
            url = new URL(repo.homepage);
        } catch {
            continue;
        }
        if (url.protocol !== "https:" && url.protocol !== "http:") continue;

        const host = normalizeHost(url.host);
        if (host === ownHost || seenHosts.has(host)) continue;
        seenHosts.add(host);

        demos.push({
            key: repo.fullName || repo.name,
            label: humanizeDemoName(repo.name),
            href: url.toString(),
            host,
            description: repo.description?.trim() || null,
        });
        if (demos.length >= limit) break;
    }

    return demos;
}
