import type { Meeting, Stage } from "./workflow";

export type ProcessStep = { name: string; kind: "CV" | "INTERVIEW" | "OFFER" };
const key = (name: string) => name.trim().toLowerCase();

export function canDecide(status: Stage, steps: ProcessStep[], meetings: Meeting[]) {
    if (meetings.some(m => m.pending_transition || m.sync_error ||
        (m.status !== "COMPLETED" && m.status !== "CANCELLED"))) return false;
    return status === "INTERVIEWED" ||
        (status === "SHORTLISTED" && steps.length > 0 && !steps.some(step => step.kind === "INTERVIEW"));
}

// A missing process permits legacy manual entry. A milestones-only process has no appointments.
export function remainingRounds(steps: ProcessStep[], meetings: Meeting[]) {
    if (!steps.length) return null;
    const taken = new Set(meetings.filter(m => m.status !== "CANCELLED").map(m => key(m.round)));
    return steps.filter(step => step.kind === "INTERVIEW" && !taken.has(key(step.name))).map(step => step.name);
}

export function roundTimeline(steps: ProcessStep[], meetings: Meeting[]) {
    const names = new Map(steps.filter(step => step.kind === "INTERVIEW").map(step => [key(step.name), step.name]));
    const latest = new Map<string, Meeting>();
    for (const meeting of [...meetings].sort((a,b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))) {
        if (meeting.status === "DRAFT") continue;
        const id = key(meeting.round);
        if (!names.has(id)) names.set(id, meeting.round);
        if (meeting.status === "CANCELLED" && latest.has(id) && latest.get(id)?.status !== "CANCELLED") continue;
        latest.set(id, meeting);
    }
    return Array.from(names, ([id, name]) => ({ name, meeting: latest.get(id) }));
}

export function nextRoundIndex(timeline: ReturnType<typeof roundTimeline>) {
    let next = -1;
    let earliest = Infinity;
    timeline.forEach(({ meeting }, index) => {
        if (!meeting || !["SCHEDULED", "RESCHEDULED"].includes(meeting.status)) return;
        const start = Date.parse(meeting.starts_at);
        if (start < earliest) {
            earliest = start;
            next = index;
        }
    });
    return next >= 0 ? next : timeline.findIndex(({ meeting }) => meeting?.status !== "COMPLETED");
}
