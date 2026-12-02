import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
    diagramTextAlternative,
    layoutDiagram,
    validateProjectDiagram,
    validateProjectDiagramBasis,
} from "../lib/project-diagram.ts";
import { getAllPortfolioProjects, validatePortfolioProjects } from "../lib/portfolio-projects.ts";

const DIAGRAM_SLUGS = ["termstead", "platen-pdf", "banking-platform", "portfolio"];

const valid = () => ({
    caption: "Two components.",
    groups: [{ id: "a", label: "A", caption: "Primary boundary", primary: true, basis: "A" }],
    nodes: [
        { id: "one", label: "One", role: "First", group: "a", col: 0, row: 0, basis: "A" },
        { id: "two", label: "Two", role: "Second", col: 1, row: 0, basis: "A" },
    ],
    edges: [{ from: "one", to: "two", label: "calls", basis: "A" }],
});

const diagramProjects = () => getAllPortfolioProjects().filter((project) => project.diagram);

test("a well-formed diagram validates", () => {
    assert.equal(validateProjectDiagram(valid()).edges.length, 1);
});

test("validator rejects dangling edges", () => {
    const d = valid();
    d.edges[0].to = "missing";
    assert.throws(() => validateProjectDiagram(d), /unknown node: missing/);
    const e = valid();
    e.edges[0].from = "ghost";
    assert.throws(() => validateProjectDiagram(e), /unknown node: ghost/);
});

test("validator rejects duplicate node, group, and edge ids", () => {
    const nodes = valid();
    nodes.nodes[1].id = "one";
    nodes.nodes[1].col = 2;
    assert.throws(() => validateProjectDiagram(nodes), /duplicate node id: one/);

    const groups = valid();
    groups.groups.push({ ...groups.groups[0] });
    assert.throws(() => validateProjectDiagram(groups), /duplicate group id: a/);

    const edges = valid();
    edges.edges.push({ ...edges.edges[0] });
    assert.throws(() => validateProjectDiagram(edges), /duplicate edge/);
});

test("validator rejects malformed structure", () => {
    const selfLoop = valid();
    selfLoop.edges[0].to = "one";
    assert.throws(() => validateProjectDiagram(selfLoop), /two different nodes/);

    const unknownGroup = valid();
    unknownGroup.nodes[0].group = "nope";
    assert.throws(() => validateProjectDiagram(unknownGroup), /unknown group/);

    const sameCell = valid();
    sameCell.nodes[1].col = 0;
    assert.throws(() => validateProjectDiagram(sameCell), /same cell|grid cell/);

    const empty = valid();
    empty.groups.push({ id: "b", label: "B", caption: "x", basis: "A" });
    assert.throws(() => validateProjectDiagram(empty), /has no nodes/);

    const noLabel = valid();
    noLabel.edges[0].label = " ";
    assert.throws(() => validateProjectDiagram(noLabel), /label must be a non-empty string/);

    assert.throws(() => validateProjectDiagram({ ...valid(), nodes: [valid().nodes[0]] }), /at least 2/);
});

test("a group may not enclose a node from another boundary", () => {
    const d = valid();
    d.nodes.push({ id: "three", label: "Three", role: "Third", group: "a", col: 2, row: 0, basis: "A" });
    d.nodes[1].group = undefined;
    assert.throws(() => validateProjectDiagram(d), /would enclose node two/);
});

test("basis must match an entry in the project record", () => {
    const d = validateProjectDiagram(valid());
    assert.doesNotThrow(() => validateProjectDiagramBasis(d, new Set(["A"]), "A"));
    assert.throws(() => validateProjectDiagramBasis(d, new Set(["B"]), "B"), /does not match an entry/);
    assert.throws(() => validateProjectDiagramBasis(d, new Set(["A"]), "Other"), /first architecture boundary/);
});

test("project validation rejects a diagram citing something the record does not state", () => {
    const [termstead] = getAllPortfolioProjects().filter((project) => project.slug === "termstead");
    const bad = JSON.parse(JSON.stringify(termstead));
    bad.diagram.edges[0].basis = "Invented boundary";
    assert.throws(() => validatePortfolioProjects([bad]), /does not match an entry/);

    const dangling = JSON.parse(JSON.stringify(termstead));
    dangling.diagram.edges[0].to = "nowhere";
    assert.throws(() => validatePortfolioProjects([dangling]), /unknown node/);
});

test("curated architecture projects carry a diagram", () => {
    assert.deepEqual(diagramProjects().map((project) => project.slug).sort(), [...DIAGRAM_SLUGS].sort());
});

test("every curated diagram only references nodes it declares and nothing is orphaned silently", () => {
    for (const project of diagramProjects()) {
        const ids = new Set(project.diagram.nodes.map((node) => node.id));
        assert.equal(ids.size, project.diagram.nodes.length, project.slug);
        for (const edge of project.diagram.edges) {
            assert.ok(ids.has(edge.from) && ids.has(edge.to), `${project.slug}: ${edge.from}->${edge.to}`);
        }
        const groupIds = new Set(project.diagram.groups.map((group) => group.id));
        for (const node of project.diagram.nodes) assert.ok(!node.group || groupIds.has(node.group));
        const primary = project.diagram.groups.filter((group) => group.primary);
        assert.equal(primary.length, 1, `${project.slug} marks one primary boundary`);
        assert.equal(primary[0].basis, project.architecture[0].boundary);
    }
});

test("diagrams do not claim connections the records leave out", () => {
    const banking = getAllPortfolioProjects().find((project) => project.slug === "banking-platform").diagram;
    const pairs = banking.edges.map((edge) => `${edge.from}>${edge.to}`).sort();
    assert.deepEqual(pairs, ["android>core", "core>kyc", "kyc>core", "web>core"]);
    const platen = getAllPortfolioProjects().find((project) => project.slug === "platen-pdf").diagram;
    assert.ok(platen.edges.every((edge) => edge.from !== "sdk" && edge.to !== "sdk"), "SDK link is not documented");
});

test("text alternative lists every node label and connection", () => {
    for (const project of diagramProjects()) {
        const alt = diagramTextAlternative(project.diagram);
        const text = [alt.summary, ...alt.nodes, ...alt.connections].join("\n");
        for (const node of project.diagram.nodes) assert.ok(text.includes(node.label), `${project.slug}: ${node.label}`);
        for (const edge of project.diagram.edges) assert.ok(text.includes(edge.label), `${project.slug}: ${edge.label}`);
        assert.equal(alt.nodes.length, project.diagram.nodes.length);
        assert.equal(alt.connections.length, project.diagram.edges.length);
    }
});

test("layout keeps nodes apart and groups around only their own nodes", () => {
    for (const project of diagramProjects()) {
        const layout = layoutDiagram(project.diagram);
        for (const a of layout.nodes) {
            assert.ok(a.x >= 0 && a.y >= 0 && a.x + layout.nodeWidth <= layout.width && a.y + layout.nodeHeight <= layout.height);
            for (const b of layout.nodes) {
                if (a === b) continue;
                const overlap = a.x < b.x + layout.nodeWidth && b.x < a.x + layout.nodeWidth
                    && a.y < b.y + layout.nodeHeight && b.y < a.y + layout.nodeHeight;
                assert.ok(!overlap, `${project.slug}: ${a.id} overlaps ${b.id}`);
            }
        }
        for (const group of layout.groups) {
            for (const node of layout.nodes.filter((item) => item.group !== group.id)) {
                const inside = node.x >= group.x && node.x + layout.nodeWidth <= group.x + group.width
                    && node.y >= group.y && node.y + layout.nodeHeight <= group.y + group.height;
                assert.ok(!inside, `${project.slug}: ${group.id} encloses ${node.id}`);
            }
        }
    }
});

test("the diagram renders from a server component with accessible markup", () => {
    const component = readFileSync("components/ProjectArchitectureMap.tsx", "utf8");
    const context = readFileSync("components/PortfolioProjectContext.tsx", "utf8");
    assert.doesNotMatch(component, /use client/);
    assert.match(component, /role="img"/);
    assert.match(component, /aria-label=/);
    assert.match(component, /aria-describedby=\{altId\}/);
    assert.match(component, /sr-only/);
    assert.match(component, /diagramTextAlternative/);
    assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b/, "theme tokens only");
    assert.match(context, /project\.diagram &&/);
    assert.ok(context.indexOf("ProjectArchitectureMap diagram") < context.indexOf("<ArchitectureBlocks"));
});
