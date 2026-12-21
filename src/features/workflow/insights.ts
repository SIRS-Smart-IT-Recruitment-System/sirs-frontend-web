import type { Submission, Meeting } from "./workflow";

export interface Skills { required: string[]; matched: string[] }

export function matchSkills(required: string[] = [], declared: string[] = []): Skills | undefined {
    const known = new Set(declared.map(skill => skill.trim().toLowerCase()).filter(Boolean));
    const unique = new Map<string, string>();
    for (const value of required) {
        const skill = value.trim();
        if (skill) unique.set(skill.toLowerCase(), skill);
    }
    if (!known.size || !unique.size) return;
    return { required: [...unique.values()], matched: [...unique].filter(([key]) => known.has(key)).map(([, name]) => name) };
}

export function skillSummary({ matched, required }: Skills) {
    return Math.round(100 * matched.length / required.length) + "% · " + matched.length + "/" + required.length + " kỹ năng";
}

export function submittedBetween(rows: Submission[], start: string, end: string) {
    const from = Date.parse(start + "T00:00:00+07:00");
    const until = Date.parse(end + "T00:00:00+07:00") + 86400000;
    return rows.filter(row => {
        const time = Date.parse(row.submitted_at);
        return time >= from && time < until;
    });
}

export function jobStats(rows: Submission[], jobs: { id: string; title: string }[], meetings: Meeting[] = []) {
    const evaluated = new Set(meetings.filter(m => m.status === "COMPLETED").map(m => m.application_id));
    const empty = (id: string, title: string) => ({ id, title, count: 0, interviewed: 0, accepted: 0, rejected: 0, withdrawn: 0 });
    const stats = new Map(jobs.map(job => [job.id, empty(job.id, job.title)]));
    for (const row of rows) {
        const job = stats.get(row.job_id) ?? empty(row.job_id, row.title);
        job.count++;
        if (evaluated.has(row.id) || row.interviewed || ["ACCEPTED", "INTERVIEWED"].includes(row.status)) job.interviewed++;
        if (row.status === "ACCEPTED") job.accepted++;
        if (row.status === "REJECTED") job.rejected++;
        if (row.status === "WITHDRAWN") job.withdrawn++;
        stats.set(job.id, job);
    }
    return [...stats.values()].sort((a, b) => b.count - a.count);
}

type Plan = {round: string; start: string; end: string; location: string};
export function validatePlans(plans: Plan[], existing: {round: string; starts_at: string; ends_at: string}[], now = Date.now()) {
    const names = new Set(existing.map(m => m.round.trim().toLowerCase()));
    const slots = existing.map(m => [Date.parse(m.starts_at), Date.parse(m.ends_at)]);
    for (const plan of plans) {
        const start = Date.parse(plan.start), end = Date.parse(plan.end);
        if (!plan.round.trim() || !plan.location.trim()) return "Hãy nhập tên vòng và địa điểm.";
        if (!Number.isFinite(start) || !Number.isFinite(end) || start <= now || end <= start) return "Hãy chọn giờ bắt đầu trong tương lai và kết thúc sau giờ bắt đầu.";
        if (names.has(plan.round.trim().toLowerCase())) return "Tên vòng đã được dùng. Hãy chọn tên khác.";
        if (slots.some(([a,b]) => a < end && start < b)) return "Hai vòng phỏng vấn bị trùng giờ. Hãy chọn thời gian khác.";
        names.add(plan.round.trim().toLowerCase());
        slots.push([start,end]);
    }
    return "";
}
