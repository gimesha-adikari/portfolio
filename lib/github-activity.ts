export type ActivityCommit = { message: string };

export type ActivityEventInput = {
    id: string;
    type: string;
    created_at: string;
    repo: { name: string };
    payload: { action?: string; ref_type?: string; commits?: ActivityCommit[] };
};

export type ActivityEntry = {
    id: string;
    repoName: string;
    /** ISO timestamp of the most recent event folded into this entry. */
    createdAt: string;
    /** Human-readable summary of what happened, without the repository name. */
    summary: string;
    /** Real commit subjects (first lines) when the events data carries them. */
    commitMessages: string[];
};

const MAX_MESSAGE_LENGTH = 110;
const MAX_MESSAGES_PER_ENTRY = 2;

function subjectLine(message: string) {
    const first = message.split(/\r?\n/, 1)[0]?.trim() ?? "";
    if (first.length <= MAX_MESSAGE_LENGTH) return first;
    return `${first.slice(0, MAX_MESSAGE_LENGTH - 1).trimEnd()}…`;
}

/** UTC calendar day, so grouping does not depend on the server timezone. */
function dayKey(iso: string) {
    return iso.slice(0, 10);
}

function describe(event: ActivityEventInput) {
    switch (event.type) {
        case "PushEvent":
            return "Pushed commits to";
        case "PullRequestEvent":
            return `${event.payload.action ?? "Updated"} a pull request in`;
        case "CreateEvent":
            return `Created ${event.payload.ref_type ?? "an item"} in`;
        case "WatchEvent":
            return "Starred";
        case "ForkEvent":
            return "Forked";
        default:
            return "Updated";
    }
}

/**
 * Collapses raw GitHub events into display entries. Events for the same
 * repository, event type and UTC day become one entry; push events merge their
 * distinct commit subjects. Entries are sorted newest-first by createdAt regardless of input order.
 */
export function summarizeActivity(events: readonly ActivityEventInput[], limit = 4): ActivityEntry[] {
    const entries = new Map<string, ActivityEntry & { type: string; action?: string }>();

    for (const event of events) {
        const key = `${event.repo.name}|${dayKey(event.created_at)}|${event.type}|${event.type === "PullRequestEvent" ? event.payload.action ?? "" : ""}`;
        const messages = (event.type === "PushEvent" ? event.payload.commits ?? [] : [])
            .map((commit) => subjectLine(commit.message))
            .filter(Boolean);

        const existing = entries.get(key);
        if (existing) {
            for (const message of messages) {
                if (!existing.commitMessages.includes(message)) existing.commitMessages.push(message);
            }
            if (event.created_at > existing.createdAt) existing.createdAt = event.created_at;
            continue;
        }

        entries.set(key, {
            id: event.id,
            repoName: event.repo.name,
            createdAt: event.created_at,
            summary: describe(event),
            commitMessages: Array.from(new Set(messages)),
            type: event.type,
            action: event.payload.action,
        });
    }

    return Array.from(entries.values())
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
        .slice(0, limit)
        .map(({ type: _type, action: _action, commitMessages, ...entry }) => ({
            ...entry,
            commitMessages: commitMessages.slice(0, MAX_MESSAGES_PER_ENTRY),
        }));
}

/** Deterministic, timezone- and locale-independent date including the year. */
export function formatActivityDate(iso: string) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}
