import {
    DIAGRAM_LINE_HEIGHTS as LH,
    diagramTextAlternative,
    layoutDiagram,
    type ProjectDiagram,
} from "@/lib/project-diagram";

/**
 * Server-rendered architecture diagram. Large screens get an inline SVG laid
 * out from the data; narrow screens get the same groups, components, and
 * connections as stacked text so nothing is scaled below a readable size.
 * Both are derived from one validated `ProjectDiagram`.
 */
export function ProjectArchitectureMap({
    diagram,
    projectTitle,
    idPrefix,
}: {
    diagram: ProjectDiagram;
    projectTitle: string;
    idPrefix: string;
}) {
    const layout = layoutDiagram(diagram);
    const alternative = diagramTextAlternative(diagram);
    const altId = `${idPrefix}-diagram-text`;
    const markerId = `${idPrefix}-diagram-arrow`;
    const nodeById = new Map(diagram.nodes.map((node) => [node.id, node]));
    const ungrouped = diagram.nodes.filter((node) => !node.group);
    const ariaLabel = `${projectTitle} architecture diagram: ${alternative.summary}`;

    return (
        <figure className="m-0 flex flex-col items-stretch gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:p-5" data-architecture-diagram={idPrefix}>
            <div className="hidden w-full lg:block">
                <svg
                    role="img"
                    aria-label={ariaLabel}
                    aria-describedby={altId}
                    viewBox={`0 0 ${layout.width} ${layout.height}`}
                    className="block h-auto w-full"
                    style={{ maxWidth: layout.width }}
                    focusable="false"
                >
                    <defs>
                        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                            <path d="M0 1 L10 5 L0 9 z" style={{ fill: "var(--accent)" }} />
                        </marker>
                    </defs>

                    {layout.groups.map((group) => (
                        <g key={group.id}>
                            <rect
                                x={group.x} y={group.y} width={group.width} height={group.height} rx={14}
                                style={{ fill: "var(--bg)", stroke: group.primary ? "var(--accent)" : "var(--border)", strokeWidth: group.primary ? 1.5 : 1 }}
                                strokeDasharray={group.primary ? undefined : "5 4"}
                            />
                            <text x={group.x + 14} y={group.y + 10 + 12} style={{ fill: "var(--fg)", fontSize: 13, fontWeight: 600 }}>
                                {group.labelLines.map((line, index) => (
                                    <tspan key={line} x={group.x + 14} dy={index === 0 ? 0 : LH.groupLabel}>{line}</tspan>
                                ))}
                            </text>
                            <text
                                x={group.x + 14}
                                y={group.y + 10 + group.labelLines.length * LH.groupLabel + 2 + 10}
                                style={{ fill: "var(--muted)", fontSize: 11 }}
                            >
                                {group.captionLines.map((line, index) => (
                                    <tspan key={line} x={group.x + 14} dy={index === 0 ? 0 : LH.groupCaption}>{line}</tspan>
                                ))}
                            </text>
                        </g>
                    ))}

                    {layout.edges.map((edge) => (
                        <g key={`${edge.from}-${edge.to}`}>
                            <line
                                x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2}
                                markerEnd={`url(#${markerId})`}
                                style={{ stroke: "var(--accent)", strokeWidth: 1.5 }}
                            />
                            {edge.labelBackdrop && (
                                <rect
                                    x={edge.labelBackdrop.x} y={edge.labelBackdrop.y} width={edge.labelBackdrop.width} height={edge.labelBackdrop.height} rx={4}
                                    style={{ fill: "var(--surface)" }}
                                />
                            )}
                            <text
                                x={edge.labelX} y={edge.labelY} textAnchor={edge.labelAnchor}
                                style={{ fill: "var(--muted)", fontSize: 11, stroke: "var(--surface)", strokeWidth: 4, paintOrder: "stroke", strokeLinejoin: "round" }}
                            >
                                {edge.labelLines.map((line, index) => (
                                    <tspan key={line} x={edge.labelX} dy={index === 0 ? 0 : LH.edge}>{line}</tspan>
                                ))}
                            </text>
                        </g>
                    ))}

                    {layout.nodes.map((node) => {
                        const roleTop = node.y + 12 + node.labelLines.length * LH.label + 4;
                        const techTop = roleTop + node.roleLines.length * LH.role + 6;
                        return (
                            <g key={node.id}>
                                <rect
                                    x={node.x} y={node.y} width={layout.nodeWidth} height={layout.nodeHeight} rx={10}
                                    style={{ fill: "var(--surface)", stroke: "var(--border)", strokeWidth: 1 }}
                                />
                                <text x={node.x + 12} y={node.y + 12 + 13} style={{ fill: "var(--fg)", fontSize: 14, fontWeight: 600 }}>
                                    {node.labelLines.map((line, index) => (
                                        <tspan key={line} x={node.x + 12} dy={index === 0 ? 0 : LH.label}>{line}</tspan>
                                    ))}
                                </text>
                                <text x={node.x + 12} y={roleTop + 11} style={{ fill: "var(--muted)", fontSize: 12 }}>
                                    {node.roleLines.map((line, index) => (
                                        <tspan key={line} x={node.x + 12} dy={index === 0 ? 0 : LH.role}>{line}</tspan>
                                    ))}
                                </text>
                                {node.techLines.length > 0 && (
                                    <text x={node.x + 12} y={techTop + 10} style={{ fill: "var(--accent)", fontSize: 11 }}>
                                        {node.techLines.map((line, index) => (
                                            <tspan key={line} x={node.x + 12} dy={index === 0 ? 0 : LH.tech}>{line}</tspan>
                                        ))}
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </svg>
            </div>

            {/* Narrow screens: the same content as stacked text. Hidden from assistive tech; the text alternative below covers both layouts. */}
            <div className="space-y-3 lg:hidden" aria-hidden="true">
                {diagram.groups.map((group) => (
                    <div
                        key={group.id}
                        className={`rounded-xl border bg-[var(--bg)] p-3 ${group.primary ? "border-[var(--accent)]" : "border-dashed border-[var(--border)]"}`}
                    >
                        <p className="text-sm font-semibold text-[var(--fg)]">{group.label}</p>
                        <p className="mt-0.5 text-xs leading-snug text-[var(--muted)]">{group.caption}</p>
                        <div className="mt-3 space-y-2">
                            {diagram.nodes.filter((node) => node.group === group.id).map((node) => (
                                <div key={node.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                                    <p className="break-words text-sm font-semibold text-[var(--fg)]">{node.label}</p>
                                    <p className="mt-1 text-xs leading-snug text-[var(--muted)]">{node.role}</p>
                                    {node.technology && <p className="mt-1 text-xs text-[var(--accent)]">{node.technology}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                {ungrouped.map((node) => (
                    <div key={node.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                        <p className="text-sm font-semibold text-[var(--fg)]">{node.label}</p>
                        <p className="mt-1 text-xs text-[var(--muted)]">{node.role}</p>
                    </div>
                ))}
                {diagram.edges.length > 0 && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                        <p className="text-sm font-semibold text-[var(--fg)]">Documented connections</p>
                        <ul className="mt-2 space-y-2 text-xs leading-snug text-[var(--muted)]">
                            {diagram.edges.map((edge) => (
                                <li key={`${edge.from}-${edge.to}`}>
                                    <span className="font-medium text-[var(--fg)]">{nodeById.get(edge.from)?.label}</span>
                                    <span className="text-[var(--accent)]"> sends to </span>
                                    <span className="font-medium text-[var(--fg)]">{nodeById.get(edge.to)?.label}</span>
                                    <span>: {edge.label}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <div id={altId} className="sr-only" data-diagram-text-alternative>
                <p>{alternative.summary}</p>
                <p>Components</p>
                <ul>{alternative.nodes.map((item) => <li key={item}>{item}</li>)}</ul>
                {alternative.connections.length > 0 && (
                    <>
                        <p>Documented connections</p>
                        <ul>{alternative.connections.map((item) => <li key={item}>{item}</li>)}</ul>
                    </>
                )}
            </div>

            <figcaption className="max-w-3xl text-sm leading-relaxed text-[var(--muted)]">{diagram.caption}</figcaption>
        </figure>
    );
}
