import type { ProjectDiagram } from "./project-diagram.ts";

/*
 * Architecture diagrams for curated projects. Every group, node, and edge
 * names the entry in the project's own record (architecture, ownership, IPC,
 * or workflow) that states it, and the project validator rejects a diagram
 * whose `basis` does not match. A relationship the records do not describe is
 * not drawn.
 */

export const termsteadDiagram = {
    caption: "How the daemon, GUI shell, and IPC/renderer boundaries relate. Only connections described in the Termstead evidence are drawn.",
    groups: [
        { id: "daemon", label: "Daemon and session authority", caption: "Primary boundary. Owner: terminal-daemon and terminal-engine", primary: true, basis: "Daemon and session authority" },
        { id: "gui", label: "GUI shell and workspace", caption: "Owner: terminal-app", basis: "GUI shell and workspace" },
        { id: "ipc", label: "IPC and rendering", caption: "Owner: terminal-ipc, SessionHub, and terminal-render", basis: "IPC and rendering" },
    ],
    nodes: [
        { id: "daemon", label: "terminal-daemon and terminal-engine", role: "Own PTYs, child processes, terminal state, revisions, and session lifetime", technology: "Rust · terminald · PTYs", group: "daemon", col: 0, row: 0, basis: "Daemon and session authority" },
        { id: "ipc", label: "terminal-ipc and SessionHub", role: "Move validated snapshots and deltas across a Unix-socket boundary", technology: "Unix sockets · SessionHub", group: "ipc", col: 1, row: 0, basis: "IPC and rendering" },
        { id: "render", label: "terminal-render", role: "Paints the terminal grid through one optimized canvas", group: "ipc", col: 1, row: 1, basis: "IPC and rendering" },
        { id: "gui", label: "terminal-app", role: "Owns windows, tabs, pane layout, focus, and commands", technology: "Rust · GPUI", group: "gui", col: 2, row: 0, basis: "GUI shell and workspace" },
    ],
    edges: [
        { from: "daemon", to: "ipc", label: "FullSnapshot and RenderDelta", basis: "Authoritative state" },
        { from: "gui", to: "ipc", label: "Request IDs, session and attachment identity", basis: "Transport and identity" },
        { from: "ipc", to: "render", label: "Validated snapshots and deltas", basis: "IPC and renderer" },
    ],
} as const satisfies ProjectDiagram;

export const platenPdfDiagram = {
    caption: "How the web workspace, Go API, and Python worker relate, with the related SDK shown as a separate optional boundary. Only connections described in the Platen PDF evidence are drawn.",
    groups: [
        { id: "web", label: "Web application", caption: "Primary boundary. Owner: pdfnest web application", primary: true, basis: "Web application" },
        { id: "api", label: "Backend/API", caption: "Owner: pdfnest-backend", basis: "Backend/API" },
        { id: "worker", label: "Processing worker", caption: "Owner: pdfnest-worker", basis: "Processing worker" },
        { id: "sdk", label: "Related document SDK", caption: "Owner: platen-document SDK. Optional; not required by the Platen PDF runtime", basis: "Related document SDK" },
    ],
    nodes: [
        { id: "web", label: "pdfnest web application", role: "Tool selection, browser-side workspace state, and preview presentation", technology: "Next.js · React · TypeScript", group: "web", col: 0, row: 0, basis: "Web application" },
        { id: "api", label: "pdfnest-backend", role: "HTTP routes, identity and quota checks, upload validation, worker dispatch, and task state", technology: "Go · Fiber · PostgreSQL · GORM", group: "api", col: 1, row: 0, basis: "Backend/API" },
        { id: "worker", label: "pdfnest-worker", role: "Processing routes, Dramatiq actors, Redis-backed job state, and OCR/document engines", technology: "Python · FastAPI · Dramatiq · Redis", group: "worker", col: 2, row: 0, basis: "Processing worker" },
        { id: "sdk", label: "platen-document SDK", role: "Independently importable local PDF, OCR, and document APIs", technology: "Python · Document SDK", group: "sdk", col: 2, row: 1, basis: "Related document SDK" },
    ],
    edges: [
        { from: "web", to: "api", label: "FormData or JSON requests", basis: "Browser to Go API" },
        { from: "api", to: "web", label: "Binary response or task reference", basis: "Browser to Go API" },
        { from: "api", to: "worker", label: "Signed HTTP requests, streaming multipart", basis: "Go API to worker" },
        { from: "worker", to: "api", label: "Job state and artifact references", basis: "Job state and artifact boundary" },
    ],
} as const satisfies ProjectDiagram;

export const portfolioDiagram = {
    caption: "How portfolio-owned content, the optional GitHub enrichment, and the presentation layer relate. Only connections described in the project record are drawn.",
    groups: [
        { id: "content", label: "Content layer", caption: "Primary boundary. Authoritative portfolio content", primary: true, basis: "Content layer" },
        { id: "presentation", label: "Presentation", caption: "Routes and styling", basis: "Presentation" },
        { id: "github", label: "GitHub enrichment", caption: "Optional; falls back to curated content", basis: "GitHub enrichment" },
        { id: "delivery", label: "Delivery and checks", caption: "Generated site files and CI checks", basis: "Delivery and checks" },
    ],
    nodes: [
        { id: "content", label: "Content records", role: "Validated TypeScript project records, YAML case studies, and MDX engineering notes", technology: "TypeScript · YAML · MDX", group: "content", col: 0, row: 0, basis: "Content layer" },
        { id: "presentation", label: "App Router routes", role: "Render normalized project and case-study models", technology: "Next.js 16 · React 19 · Tailwind CSS v4", group: "presentation", col: 1, row: 0, basis: "Presentation" },
        { id: "delivery", label: "Delivery and checks", role: "Sitemap, robots, Open Graph images, security headers, and CI checks", technology: "GitHub Actions · Node.js test runner", group: "delivery", col: 0, row: 1, basis: "Delivery and checks" },
        { id: "github", label: "GitHub REST API", role: "Optional public repository facts for explicitly listed repositories", technology: "GitHub REST API", group: "github", col: 1, row: 1, basis: "GitHub enrichment" },
    ],
    edges: [
        { from: "content", to: "presentation", label: "Normalized project and case-study models", basis: "Presentation" },
        { from: "github", to: "presentation", label: "Optional facts; failures fall back to curated content", basis: "GitHub enrichment" },
    ],
} as const satisfies ProjectDiagram;
