import type { CandidateInterview } from "../../../types/interviewTypes";

export function downloadInterviewCalendarEvent(interview: CandidateInterview) {
    const stamp = (time: number) => new Date(time).toISOString().replace(/[-:]|\.\d+/g, "");
    const escape = (value: string) =>
        value.replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//SIRS//Candidate Interviews//VI",
        "BEGIN:VEVENT",
        "UID:" + interview.id + "-" + stamp(interview.startsAt) + "@sirs-preview",
        "DTSTAMP:" + stamp(Date.now()),
        "DTSTART:" + stamp(interview.startsAt),
        "DTEND:" + stamp(interview.startsAt + interview.duration * 60_000),
        "SUMMARY:" + escape("[Minh họa] " + interview.company + " · " + interview.position),
        "DESCRIPTION:" + escape(interview.notes),
        "END:VEVENT",
        "END:VCALENDAR",
        "",
    ];
    const url = URL.createObjectURL(
        new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "sirs-" + interview.id + ".ics";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
