import type { ProjectWorkflow } from "@/lib/project-evidence";
import { ProjectEvidenceBadge } from "./ProjectEvidenceBadge";

const MODE_LABELS: Record<ProjectWorkflow["mode"], string> = {
    sync: "Synchronous",
    async: "Asynchronous",
    preview: "Preview",
};

/** Cell label shown above each value when the table is stacked on narrow screens. */
const cell = "block whitespace-normal px-4 py-2 md:table-cell md:p-4 before:mb-1 before:block before:text-[10px] before:font-semibold before:uppercase before:tracking-[0.12em] before:text-[var(--muted)] before:content-[attr(data-label)] md:before:hidden";

export function ProjectWorkflowMatrix({ workflows }: { workflows: readonly ProjectWorkflow[] }) {
    if (workflows.length === 0) return null;

    return (
        <section aria-labelledby="project-workflow-title" className="space-y-4">
            <div>
                <h3 id="project-workflow-title" className="text-xl font-bold text-[var(--fg)]">Workflow modes</h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
                    The product keeps immediate responses, queued processing, and page previews as distinct contracts.
                </p>
            </div>
            <div tabIndex={0} role="region" aria-label="Scrollable workflow table" className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] md:overflow-x-auto">
                <table className="block w-full border-collapse text-left text-sm md:[display:table]">
                    <caption className="sr-only">Workflow modes with entry point, owner, processing boundary, result, and evidence classification.</caption>
                    <thead className="sr-only bg-[var(--bg)] text-xs uppercase tracking-[0.12em] text-[var(--muted)] md:not-sr-only md:table-header-group">
                        <tr className="md:table-row">
                            <th scope="col" className="p-4">Workflow</th>
                            <th scope="col" className="p-4">Mode</th>
                            <th scope="col" className="p-4">Entry point / owner</th>
                            <th scope="col" className="p-4">Processing and result</th>
                        </tr>
                    </thead>
                    <tbody className="block md:table-row-group">
                        {workflows.map((workflow) => (
                            <tr key={workflow.title} className="block border-t border-[var(--border)] py-3 align-top first:border-t-0 md:table-row md:py-0 md:first:border-t">
                                <th scope="row" className="block px-4 pb-1 pt-2 text-base font-semibold text-[var(--fg)] md:table-cell md:p-4 md:text-sm">{workflow.title}</th>
                                <td className={cell} data-label="Mode">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex rounded-full border border-[var(--border)] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)]">
                                            {MODE_LABELS[workflow.mode]}
                                        </span>
                                        <ProjectEvidenceBadge classification={workflow.classification} />
                                    </div>
                                </td>
                                <td className={`${cell} text-xs leading-relaxed text-[var(--muted)]`} data-label="Entry point / owner">
                                    <p>{workflow.entryPoint}</p>
                                    <p className="mt-2"><span className="font-semibold text-[var(--fg)]">Owner: </span>{workflow.owner}</p>
                                </td>
                                <td className={`${cell} leading-relaxed text-[var(--fg)]`} data-label="Processing and result">
                                    <p>{workflow.processing}</p>
                                    <p className="mt-2 text-xs text-[var(--muted)]"><span className="font-semibold text-[var(--fg)]">Result: </span>{workflow.result}</p>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
