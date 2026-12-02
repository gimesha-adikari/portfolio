import Image from "next/image";
import Link from "next/link";
import type { PortfolioProject, RepositoryFacts } from "@/lib/portfolio-projects";
import { ProjectFingerprint } from "@/components/ProjectFingerprint";

function labelForStatus(status: PortfolioProject["status"]) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

export function PortfolioProjectCard({
    project,
    facts = [],
    variant = "default",
    lead = false,
}: {
    project: PortfolioProject;
    facts?: readonly RepositoryFacts[];
    variant?: "default" | "homepage" | "secondary";
    /** Wide homepage layout: identity left, problem and boundary right on desktop. */
    lead?: boolean;
}) {
    const isLead = lead && variant === "homepage";
    const isSecondary = variant === "secondary";
    const technologies = Array.from(
        new Set(project.architecture.flatMap((block) => block.technologies)),
    ).slice(0, 5);
    const titleId = `${project.slug}-portfolio-project-title`;

    return (
        <Link
            href={`/projects/${project.slug}`}
            className={`group portfolio-project-card__link block h-full ${isSecondary ? "projects-secondary-card__link" : ""}`}
            prefetch={false}
        >
            <article
                className={`relative h-full rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ${isSecondary ? "projects-secondary-card__surface p-4 sm:p-5" : "p-5 md:p-6 transition-transform duration-300 group-hover:-translate-y-1"} ${isLead ? "portfolio-project-card--lead lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-12 lg:p-8" : ""}`}
                aria-labelledby={titleId}
            >
                {variant === "homepage" && project.cover && (
                    <div className={`relative mb-5 aspect-[16/8] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg)] ${isLead ? "lg:col-span-full lg:mb-6 lg:aspect-[16/6]" : ""}`}>
                        <Image
                            src={project.cover.src}
                            alt={project.cover.alt}
                            fill
                            className="object-cover object-top"
                            sizes={isLead ? "(min-width: 1024px) 960px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                        />
                    </div>
                )}
                <div className={`flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] ${isLead ? "lg:col-start-1" : ""}`}>
                    {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--fg)]">
                            <span className="icon-[tabler--sparkles] size-3.5 text-[var(--accent)]" aria-hidden />
                            Featured
                        </span>
                    )}
                    <span className="rounded-full border border-[var(--border)] px-2.5 py-1">
                        {labelForStatus(project.status)}
                    </span>
                    {project.category && <span>{project.category}</span>}
                </div>

                <div className={`portfolio-project-card__title-row ${isSecondary ? "mt-4" : "mt-5"} flex items-start justify-between gap-3 ${isLead ? "lg:col-start-1" : ""}`}>
                    <h3
                        id={titleId}
                        className={`min-w-0 flex-1 ${isSecondary ? "text-lg sm:text-xl" : "text-xl"} font-bold tracking-tight text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]`}
                    >
                        {project.title}
                    </h3>
                    {variant === "homepage" && <ProjectFingerprint projectSlug={project.slug} />}
                </div>
                <p className={`mt-2 text-sm leading-relaxed text-[var(--muted)] ${isLead ? "lg:col-start-1" : ""}`}>
                    {project.tagline}
                </p>

                {variant === "homepage" ? (
                    <div className={`${isSecondary ? "mt-4" : "mt-5"} grid gap-3 text-xs text-[var(--muted)] sm:grid-cols-2 ${isLead ? "lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:gap-8 lg:self-center lg:border-l lg:border-[var(--border)] lg:pl-8" : ""}`}>
                        <div>
                            <div className="font-semibold uppercase tracking-[0.16em]">Problem</div>
                            <div className="mt-1 text-sm leading-relaxed text-[var(--fg)]">{project.problem}</div>
                        </div>
                        <div>
                            <div className="font-semibold uppercase tracking-[0.16em]">Primary boundary</div>
                            <div className="mt-1 text-sm text-[var(--fg)]">{project.architecture[0]?.boundary ?? "System architecture"}</div>
                        </div>
                    </div>
                ) : (
                    <div className="mt-5 grid gap-3 text-xs text-[var(--muted)] sm:grid-cols-2">
                        <div>
                            <div className="font-semibold uppercase tracking-[0.16em]">Role</div>
                            <div className="mt-1 text-sm text-[var(--fg)]">{project.role}</div>
                        </div>
                        <div>
                            <div className="font-semibold uppercase tracking-[0.16em]">Repositories</div>
                            <div className="mt-1 text-sm text-[var(--fg)]">
                                {project.repositories.length} grouped source{project.repositories.length === 1 ? "" : "s"}
                                {facts.length > 0 ? ` · ${facts.length} public fact${facts.length === 1 ? "" : "s"}` : ""}
                            </div>
                        </div>
                    </div>
                )}

                {technologies.length > 0 && (
                    <div className={`${isSecondary ? "mt-4" : "mt-5"} flex flex-wrap gap-2 ${isLead ? "lg:col-start-1" : ""}`}>
                        {technologies.map((technology) => (
                            <span
                                key={technology}
                                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium text-[var(--muted)]"
                            >
                                {technology}
                            </span>
                        ))}
                    </div>
                )}

                <div className={`${isSecondary ? "mt-5" : "mt-6"} flex items-center justify-between text-xs text-[var(--muted)] ${isLead ? "lg:col-span-full" : ""}`}>
                    {variant === "homepage" ? (
                        <span>Portfolio-owned system</span>
                    ) : (
                        <span>{project.caseStudies?.length ?? 0} associated case studies</span>
                    )}
                    <span className={`inline-flex items-center gap-1 group-hover:text-[var(--accent)] transition-colors ${variant === "homepage" ? "portfolio-project-card__arrow" : ""}`}>
                        {variant === "homepage" ? "Explore system" : "View project"}
                        <span className="icon-[tabler--arrow-up-right] size-4" aria-hidden />
                    </span>
                </div>
            </article>
        </Link>
    );
}
