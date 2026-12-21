import { vietnamDateKey } from "./interviewTime";
import { searchable } from "../company/recruitment/recruitment-data/recruitmentUtils";
import type { Meeting } from "./workflow";

export const meetingLabels = {
    SCHEDULED: "Đã lên lịch", RESCHEDULED: "Đã đổi lịch", DRAFT: "Đang xác nhận",
    COMPLETED: "Đã đánh giá", CANCELLED: "Đã hủy",
};

// Calendar cells represent plain dates. Only convert actual meeting instants to Vietnam time.
export function dayKey(date: Date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")].join("-");
}

export function monthDays(month: Date) {
    const year = month.getFullYear(), index = month.getMonth();
    const offset = (new Date(year, index, 1).getDay() + 6) % 7;
    const length = new Date(year, index + 1, 0).getDate();
    return Array.from({ length: Math.ceil((length + offset) / 7) * 7 },
        (_, i) => new Date(year, index, i - offset + 1));
}

export function groupMeetings(rows: Meeting[], query: string, status: string, today: string) {
    const term = searchable(query);
    const days = new Map<string, Meeting[]>();
    const filtered = rows.filter(m => (!status || status === m.status) && (!term ||
        searchable([m.candidate_name, m.title, m.round, m.interviewer_email].join(" ")).includes(term)));
    // Keep each day's agenda in chronological order.
    filtered.sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
    for (const meeting of filtered) {
        const key = vietnamDateKey(Date.parse(meeting.starts_at));
        if (!days.has(key)) days.set(key, []);
        days.get(key)!.push(meeting);
    }
    return new Map([...days].sort(([a], [b]) => {
        if (a < today && b < today) return b.localeCompare(a);
        if (a < today || b < today) return a < today ? 1 : -1;
        return a.localeCompare(b);
    }));
}
