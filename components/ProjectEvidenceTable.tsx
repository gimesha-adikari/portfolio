import { shortSourceLabel, type EvidenceSource, type ProjectEvidenceMeasurement } from "@/lib/project-evidence";
import { ProjectEvidenceBadge } from "./ProjectEvidenceBadge";

const cell = "block whitespace-normal px-4 py-2 md:table-cell md:p-4 before:mb-1 before:block before:text-[10px] before:font-semibold before:uppercase before:tracking-[0.12em] before:text-[var(--muted)] before:content-[attr(data-label)] md:before:hidden";

export function ProjectEvidenceTable({
    measurements,
    sources,
}: {
    measurements: readonly ProjectEvidenceMeasurement[];
    sources: readonly EvidenceSource[];
}) {
    const sourcesById = new Map(sources.map((source) => [source.id, source]));

    return (
        <section aria-labelledby="project-measurements-title" className="space-y-4">
            <div>
                <h3 id="project-measurements-title" className="text-xl font-bold text-[var(--fg)]">Evidence, measurements, and limits</h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">Values retain their context, sample, method, and limits so an implementation detail is not mistaken for universal capacity or outcome evidence.</p>
            </div>
            <div tabIndex={0} role="region" aria-label="Scrollable project evidence table" className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] lg:overflow-x-auto">
                <table className="block w-full border-collapse text-left text-sm lg:[display:table]">
                    <caption className="sr-only">Project evidence table with classification, result, method, environment, sample, limitations, and source.</caption>
                    <thead className="sr-only bg-[var(--bg)] text-xs uppercase tracking-[0.12em] text-[var(--muted)] lg:not-sr-only lg:table-header-group">
                        <tr>
                            <th scope="col" className="p-4">Evidence</th>
                            <th scope="col" className="p-4">Classification</th>
                            <th scope="col" className="p-4">Result and context</th>
                            <th scope="col" className="p-4">Method / environment / sample</th>
                            <th scope="col" className="p-4">Limitations</th>
                        </tr>
                    </thead>
                    <tbody className="block lg:table-row-group">
                        {measurements.map((measurement) => (
                            <tr key={measurement.claim} className="block border-t border-[var(--border)] py-3 align-top first:border-t-0 lg:table-row lg:py-0 lg:first:border-t">
                                <th scope="row" className="block px-4 pb-1 pt-2 text-base font-semibold text-[var(--fg)] lg:table-cell lg:p-4 lg:text-sm">{measurement.claim}</th>
                                <td className={`${cell} lg:align-top`} data-label="Classification"><ProjectEvidenceBadge classification={measurement.classification} /></td>
                                <td className={`${cell} leading-relaxed text-[var(--fg)]`} data-label="Result and context">
                                    <p>{measurement.result}</p>
                                    <p className="mt-2 text-xs text-[var(--muted)]">{measurement.context}</p>
                                </td>
                                <td className={`${cell} text-xs leading-relaxed text-[var(--muted)]`} data-label="Method / environment / sample">
                                    <p><span className="font-semibold text-[var(--fg)]">Method: </span>{measurement.method}</p>
                                    <p className="mt-2"><span className="font-semibold text-[var(--fg)]">Environment: </span>{measurement.environment}</p>
                                    <p className="mt-2"><span className="font-semibold text-[var(--fg)]">Sample: </span>{measurement.sample}</p>
                                    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                                        <span className="font-semibold text-[var(--fg)]">Sources:</span>
                                        {measurement.sources.map((sourceId) => {
                                            const source = sourcesById.get(sourceId);
                                            return source ? <a key={source.id} href={source.url} title={source.label} target="_blank" rel="noopener noreferrer" className="font-mono text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]">{shortSourceLabel(source.url)}</a> : null;
                                        })}
                                    </p>
                                </td>
                                <td className={`${cell} text-xs leading-relaxed text-[var(--muted)]`} data-label="Limitations">
                                    <ul className="space-y-2">
                                        {measurement.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
                                    </ul>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
