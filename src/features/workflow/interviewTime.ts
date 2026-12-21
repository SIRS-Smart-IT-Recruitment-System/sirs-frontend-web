export const interviewZone = "Asia/Ho_Chi_Minh";
export const interviewClock = new Intl.DateTimeFormat("vi-VN", {
    timeZone: interviewZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
export const interviewDate = new Intl.DateTimeFormat("vi-VN", {
    timeZone: interviewZone, day: "2-digit", month: "2-digit", year: "numeric",
});

// Interview dates are Vietnamese civil dates, regardless of the browser's time zone.
export function vietnamDateKey(timestamp: number) {
    return new Date(timestamp + 7 * 3600000).toISOString().slice(0, 10);
}

export function interviewInstant(day: string, hour: string, minute: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^([01]\d|2[0-3])$/.test(hour) || !/^[0-5]\d$/.test(minute)) return "";
    const time = Date.parse(`${day}T${hour}:${minute}:00+07:00`);
    return Number.isFinite(time) && vietnamDateKey(time) === day ? new Date(time).toISOString() : "";
}

export function interviewFields(raw?: string) {
    if (!raw) return { day: "", hour: "", minute: "" };
    const time = Date.parse(raw);
    const [hour, minute] = interviewClock.format(time).split(":");
    return { day: vietnamDateKey(time), hour, minute };
}

export function interviewDateTime(raw: string) {
    const time = Date.parse(raw);
    return interviewClock.format(time) + " · " + interviewDate.format(time);
}

export function interviewRange(start: number, end: number) {
    const from = interviewClock.format(start), to = interviewClock.format(end);
    if (vietnamDateKey(start) === vietnamDateKey(end)) {
        return from + " – " + to + " · " + interviewDate.format(start);
    }
    return from + " " + interviewDate.format(start) + " – " + to + " " + interviewDate.format(end);
}
