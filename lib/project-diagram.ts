export type ProjectDiagramGroup = {
    id: string;
    /** Name of the architecture boundary this group draws. */
    label: string;
    /** Short caption: ownership wording taken from the project record. */
    caption: string;
    /** True for the project's primary boundary (its first architecture block). */
    primary?: boolean;
    /** Architecture boundary name in the project record that backs this group. */
    basis: string;
};

export type ProjectDiagramNode = {
    id: string;
    label: string;
    role: string;
    technology?: string;
    group?: string;
    /** Grid cell used for layout only; carries no meaning beyond placement. */
    col: number;
    row: number;
    /** Boundary, owner, or ownership entry in the project record that states this component. */
    basis: string;
};

export type ProjectDiagramEdge = {
    from: string;
    to: string;
    label: string;
    /** IPC boundary, workflow, ownership, or architecture entry in the project record that states this relationship. */
    basis: string;
};

export type ProjectDiagram = {
    caption: string;
    groups: readonly ProjectDiagramGroup[];
    nodes: readonly ProjectDiagramNode[];
    edges: readonly ProjectDiagramEdge[];
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, path: string, max = 200): string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${path} must be a non-empty string`);
    }
    const trimmed = value.trim();
    if (trimmed.length > max) throw new Error(`${path} must be at most ${max} characters`);
    return trimmed;
}

function optionalString(value: unknown, path: string, max = 200): string | undefined {
    if (value === undefined || value === null) return undefined;
    return requiredString(value, path, max);
}

function gridNumber(value: unknown, path: string): number {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        throw new Error(`${path} must be a non-negative number`);
    }
    return value;
}

function entries(value: unknown, path: string, min: number): unknown[] {
    if (!Array.isArray(value) || value.length < min) {
        throw new Error(`${path} must contain at least ${min} entr${min === 1 ? "y" : "ies"}`);
    }
    return value;
}

export function validateProjectDiagram(value: unknown, path = "diagram"): ProjectDiagram {
    const record = isRecord(value) ? value : {};
    const caption = requiredString(record.caption, `${path}.caption`, 280);

    const groups = entries(record.groups, `${path}.groups`, 1).map((item, index): ProjectDiagramGroup => {
        const group = isRecord(item) ? item : {};
        const at = `${path}.groups[${index}]`;
        if (group.primary !== undefined && typeof group.primary !== "boolean") {
            throw new Error(`${at}.primary must be boolean`);
        }
        return {
            id: requiredString(group.id, `${at}.id`, 40),
            label: requiredString(group.label, `${at}.label`, 60),
            caption: requiredString(group.caption, `${at}.caption`, 120),
            primary: group.primary === true ? true : undefined,
            basis: requiredString(group.basis, `${at}.basis`),
        };
    });

    const groupIds = new Set<string>();
    for (const group of groups) {
        if (groupIds.has(group.id)) throw new Error(`${path} has duplicate group id: ${group.id}`);
        groupIds.add(group.id);
    }
    if (groups.filter((group) => group.primary).length > 1) {
        throw new Error(`${path} may mark at most one group as primary`);
    }

    const nodes = entries(record.nodes, `${path}.nodes`, 2).map((item, index): ProjectDiagramNode => {
        const node = isRecord(item) ? item : {};
        const at = `${path}.nodes[${index}]`;
        const group = optionalString(node.group, `${at}.group`, 40);
        if (group !== undefined && !groupIds.has(group)) {
            throw new Error(`${at}.group references unknown group: ${group}`);
        }
        return {
            id: requiredString(node.id, `${at}.id`, 40),
            label: requiredString(node.label, `${at}.label`, 48),
            role: requiredString(node.role, `${at}.role`, 96),
            technology: optionalString(node.technology, `${at}.technology`, 64),
            group,
            col: gridNumber(node.col, `${at}.col`),
            row: gridNumber(node.row, `${at}.row`),
            basis: requiredString(node.basis, `${at}.basis`),
        };
    });

    const nodeIds = new Set<string>();
    const cells = new Set<string>();
    for (const node of nodes) {
        if (nodeIds.has(node.id)) throw new Error(`${path} has duplicate node id: ${node.id}`);
        nodeIds.add(node.id);
        const cell = `${node.col}:${node.row}`;
        if (cells.has(cell)) throw new Error(`${path} places two nodes in grid cell ${cell}`);
        cells.add(cell);
    }

    for (const group of groups) {
        const members = nodes.filter((node) => node.group === group.id);
        if (members.length === 0) throw new Error(`${path} group ${group.id} has no nodes`);
        const minCol = Math.min(...members.map((node) => node.col));
        const maxCol = Math.max(...members.map((node) => node.col));
        const minRow = Math.min(...members.map((node) => node.row));
        const maxRow = Math.max(...members.map((node) => node.row));
        const intruder = nodes.find((node) => node.group !== group.id
            && node.col >= minCol && node.col <= maxCol && node.row >= minRow && node.row <= maxRow);
        if (intruder) throw new Error(`${path} group ${group.id} would enclose node ${intruder.id} from another boundary`);
    }

    const seenEdges = new Set<string>();
    const edges = entries(record.edges, `${path}.edges`, 0).map((item, index): ProjectDiagramEdge => {
        const edge = isRecord(item) ? item : {};
        const at = `${path}.edges[${index}]`;
        const from = requiredString(edge.from, `${at}.from`, 40);
        const to = requiredString(edge.to, `${at}.to`, 40);
        if (!nodeIds.has(from)) throw new Error(`${at}.from references unknown node: ${from}`);
        if (!nodeIds.has(to)) throw new Error(`${at}.to references unknown node: ${to}`);
        if (from === to) throw new Error(`${at} must connect two different nodes`);
        const key = `${from}->${to}`;
        if (seenEdges.has(key)) throw new Error(`${path} has duplicate edge: ${key}`);
        seenEdges.add(key);
        return {
            from,
            to,
            label: requiredString(edge.label, `${at}.label`, 64),
            basis: requiredString(edge.basis, `${at}.basis`),
        };
    });

    return { caption, groups, nodes, edges };
}

/**
 * Checks that every claim in the diagram points at an entry that the project
 * record actually states. `allowedBases` is built from the same record.
 */
export function validateProjectDiagramBasis(
    diagram: ProjectDiagram,
    allowedBases: ReadonlySet<string>,
    primaryBoundary: string | undefined,
    path = "diagram",
): void {
    const check = (basis: string, at: string) => {
        if (!allowedBases.has(basis)) throw new Error(`${at}.basis does not match an entry in the project record: ${basis}`);
    };
    diagram.groups.forEach((group, index) => {
        check(group.basis, `${path}.groups[${index}]`);
        if (group.primary && group.basis !== primaryBoundary) {
            throw new Error(`${path}.groups[${index}] is primary but does not match the first architecture boundary`);
        }
    });
    diagram.nodes.forEach((node, index) => check(node.basis, `${path}.nodes[${index}]`));
    diagram.edges.forEach((edge, index) => check(edge.basis, `${path}.edges[${index}]`));
}

export type DiagramTextAlternative = {
    summary: string;
    nodes: readonly string[];
    connections: readonly string[];
};

export function diagramTextAlternative(diagram: ProjectDiagram): DiagramTextAlternative {
    const byId = new Map(diagram.nodes.map((node) => [node.id, node]));
    const groupById = new Map(diagram.groups.map((group) => [group.id, group]));
    return {
        summary: `${diagram.nodes.length} components in ${diagram.groups.length} ownership boundaries with ${diagram.edges.length} documented connection${diagram.edges.length === 1 ? "" : "s"}.`,
        nodes: diagram.nodes.map((node) => {
            const group = node.group ? groupById.get(node.group) : undefined;
            return [
                node.label,
                node.role,
                node.technology ? `Technology: ${node.technology}` : undefined,
                group ? `Boundary: ${group.label} (${group.caption})` : undefined,
            ].filter(Boolean).join(". ");
        }),
        connections: diagram.edges.map((edge) => `${byId.get(edge.from)?.label} to ${byId.get(edge.to)?.label}: ${edge.label}`),
    };
}

/* ---------- layout (pure; used by the server-rendered SVG) ---------- */

export function wrapText(text: string, limit: number): string[] {
    const lines: string[] = [];
    let current = "";
    for (const word of text.split(/\s+/)) {
        if (current && (current + " " + word).length > limit) {
            lines.push(current);
            current = word;
        } else {
            current = current ? `${current} ${word}` : word;
        }
    }
    if (current) lines.push(current);
    return lines;
}

export const DIAGRAM_METRICS = {
    nodeWidth: 214,
    gapX: 166,
    gapY: 34,
    outer: 10,
    groupPad: 14,
    labelLimit: 22,
    roleLimit: 31,
    techLimit: 34,
    groupLabelLimit: 20,
    groupCaptionLimit: 22,
    edgeLabelLimit: 20,
} as const;

export type LaidOutNode = ProjectDiagramNode & {
    x: number;
    y: number;
    labelLines: string[];
    roleLines: string[];
    techLines: string[];
};

export type LaidOutGroup = ProjectDiagramGroup & {
    x: number;
    y: number;
    width: number;
    height: number;
    labelLines: string[];
    captionLines: string[];
};

export type LaidOutEdge = ProjectDiagramEdge & {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    labelX: number;
    labelY: number;
    labelAnchor: "middle" | "start";
    labelLines: string[];
    /** Solid backing for a label that sits on a sloped line. */
    labelBackdrop?: { x: number; y: number; width: number; height: number };
};

export type DiagramLayout = {
    width: number;
    height: number;
    nodeWidth: number;
    nodeHeight: number;
    nodes: LaidOutNode[];
    groups: LaidOutGroup[];
    edges: LaidOutEdge[];
};

const LH = { label: 17, role: 15, tech: 14, groupLabel: 16, groupCaption: 14, edge: 13 } as const;
const PAIR_OFFSET = 11;
const CHAR_WIDTH = 5.6;

export function layoutDiagram(diagram: ProjectDiagram): DiagramLayout {
    const m = DIAGRAM_METRICS;
    const nodeText = diagram.nodes.map((node) => ({
        labelLines: wrapText(node.label, m.labelLimit),
        roleLines: wrapText(node.role, m.roleLimit),
        techLines: node.technology ? wrapText(node.technology, m.techLimit) : [],
    }));
    const nodeHeight = Math.max(...nodeText.map((text) =>
        12 + text.labelLines.length * LH.label + 4 + text.roleLines.length * LH.role
        + (text.techLines.length ? 6 + text.techLines.length * LH.tech : 0) + 12));

    const groupText = diagram.groups.map((group) => ({
        labelLines: wrapText(group.label, m.groupLabelLimit),
        captionLines: wrapText(group.caption, m.groupCaptionLimit),
    }));
    const head = 10 + Math.max(...groupText.map((text) =>
        text.labelLines.length * LH.groupLabel + 2 + text.captionLines.length * LH.groupCaption)) + 8;

    const colPitch = m.nodeWidth + m.gapX;
    const rowPitch = nodeHeight + head + m.groupPad + m.gapY;
    const originX = m.outer + m.groupPad;
    const originY = m.outer + head;

    const nodes: LaidOutNode[] = diagram.nodes.map((node, index) => ({
        ...node,
        ...nodeText[index],
        x: originX + node.col * colPitch,
        y: originY + node.row * rowPitch,
    }));
    const nodeById = new Map(nodes.map((node) => [node.id, node]));

    const groups: LaidOutGroup[] = diagram.groups.map((group, index) => {
        const members = nodes.filter((node) => node.group === group.id);
        const x = Math.min(...members.map((node) => node.x)) - m.groupPad;
        const y = Math.min(...members.map((node) => node.y)) - head;
        const right = Math.max(...members.map((node) => node.x)) + m.nodeWidth + m.groupPad;
        const bottom = Math.max(...members.map((node) => node.y)) + nodeHeight + m.groupPad;
        return { ...group, ...groupText[index], x, y, width: right - x, height: bottom - y };
    });

    const pairKeys = new Set(diagram.edges.map((edge) => `${edge.from}->${edge.to}`));
    const edges: LaidOutEdge[] = diagram.edges.map((edge) => {
        const a = nodeById.get(edge.from)!;
        const b = nodeById.get(edge.to)!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const labelLines = wrapText(edge.label, m.edgeLabelLimit);
        const hasReverse = pairKeys.has(`${edge.to}->${edge.from}`);
        const textHeight = labelLines.length * LH.edge;

        if (Math.abs(dx) >= Math.abs(dy)) {
            const offset = hasReverse ? (edge.from < edge.to ? -PAIR_OFFSET : PAIR_OFFSET) : 0;
            const x1 = dx >= 0 ? a.x + m.nodeWidth : a.x;
            const x2 = dx >= 0 ? b.x : b.x + m.nodeWidth;
            const y1 = a.y + nodeHeight / 2 + offset;
            const y2 = b.y + nodeHeight / 2 + offset;
            const midY = (y1 + y2) / 2;
            const onLine = !hasReverse && Math.abs(y2 - y1) > 1;
            const labelX = (x1 + x2) / 2;
            if (onLine) {
                const boxWidth = Math.max(...labelLines.map((line) => line.length)) * CHAR_WIDTH + 10;
                const boxHeight = textHeight + 6;
                return {
                    ...edge, x1, y1, x2, y2, labelX,
                    labelY: midY - textHeight / 2 + LH.edge - 3,
                    labelAnchor: "middle", labelLines,
                    labelBackdrop: { x: labelX - boxWidth / 2, y: midY - boxHeight / 2, width: boxWidth, height: boxHeight },
                };
            }
            const labelY = offset > 0
                ? midY + 7 + LH.edge - 3
                : midY - 7 - (textHeight - LH.edge);
            return { ...edge, x1, y1, x2, y2, labelX, labelY, labelAnchor: "middle", labelLines };
        }
        const x = a.x + m.nodeWidth - 20;
        const y1 = dy >= 0 ? a.y + nodeHeight : a.y;
        const y2 = dy >= 0 ? b.y : b.y + nodeHeight;
        return {
            ...edge, x1: x, y1, x2: x, y2,
            labelX: x + 9,
            labelY: (y1 + y2) / 2 - textHeight / 2 + LH.edge - 3,
            labelAnchor: "start",
            labelLines,
        };
    });

    const labelRight = Math.max(0, ...edges.filter((edge) => edge.labelAnchor === "start")
        .map((edge) => edge.labelX + Math.max(...edge.labelLines.map((line) => line.length)) * CHAR_WIDTH + 2));
    const width = Math.max(labelRight, ...groups.map((group) => group.x + group.width), ...nodes.map((node) => node.x + m.nodeWidth)) + m.outer;
    const height = Math.max(...groups.map((group) => group.y + group.height), ...nodes.map((node) => node.y + nodeHeight)) + m.outer;
    return { width, height, nodeWidth: m.nodeWidth, nodeHeight, nodes, groups, edges };
}

export const DIAGRAM_LINE_HEIGHTS = LH;
