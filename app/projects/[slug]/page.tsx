import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioProjectDetail } from "@/components/PortfolioProjectDetail";
import { RepositoryArchiveDetail } from "@/components/RepositoryArchiveDetail";
import { buildNotFoundMetadata, buildRouteMetadata } from "@/lib/route-metadata";
import { getProjectRouteParams, resolvePortfolioProject } from "@/lib/portfolio-resolver";

export const dynamicParams = false;
export const revalidate = 3600;

type Params = { slug: string };

export async function generateStaticParams() {
    return getProjectRouteParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { slug } = await params;
    const resolved = await resolvePortfolioProject(slug);

    if (!resolved) {
        return buildNotFoundMetadata({ label: "Project", path: `/projects/${slug}` });
    }

    if (resolved.kind === "curated") {
        return buildRouteMetadata({
            title: resolved.project.title,
            description: resolved.project.tagline,
            path: `/projects/${resolved.project.slug}`,
            type: "website",
            imageAlt: `${resolved.project.title}: ${resolved.project.tagline}`,
        });
    }

    const title = resolved.project.story?.title ?? resolved.project.repository.name;
    const repositoryDescription = resolved.project.repository.description?.trim();
    const description = resolved.project.story?.summary
        ?? (repositoryDescription && !/^no\s+(github\s+)?description\b/i.test(repositoryDescription) ? repositoryDescription : null)
        ?? `Source code and details for ${resolved.project.repository.name}.`;
    return buildRouteMetadata({
        title,
        description,
        path: `/projects/${resolved.project.repository.name}`,
        ogImagePath: "/projects/opengraph-image",
        type: "website",
        imageAlt: `${title}: public repository on GitHub`,
    });
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
    const { slug } = await params;
    const resolved = await resolvePortfolioProject(slug);
    if (!resolved) notFound();

    return resolved.kind === "curated"
        ? <PortfolioProjectDetail project={resolved.project} facts={resolved.facts} />
        : <RepositoryArchiveDetail archive={resolved.project} />;
}
