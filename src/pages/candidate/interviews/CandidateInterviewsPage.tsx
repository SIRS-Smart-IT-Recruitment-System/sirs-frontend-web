import { CalendarDays, List } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { CANDIDATE_INTERVIEWS_PREVIEW } from "../../../constants/candidateActivityPreview";
import InterviewCalendar from "../../../features/interviews/candidate/interview-calendar/InterviewCalendar";
import InterviewCard from "../../../features/interviews/candidate/interview-card/InterviewCard";
import InterviewDetails from "../../../features/interviews/candidate/interview-details/InterviewDetails";
import InterviewPreparation from "../../../features/interviews/candidate/interview-preparation/InterviewPreparation";
import NextInterview from "../../../features/interviews/candidate/next-interview/NextInterview";
import type { CandidateInterview } from "../../../types/interviewTypes";
import styles from "./CandidateInterviewsPage.module.css";

const interviews = CANDIDATE_INTERVIEWS_PREVIEW;
const nextInterview = interviews.find((interview) => interview.status === "upcoming");
const filters = [
    {
        id: "all",
        label: "Tất cả",
        matches: () => true,
    },
    {
        id: "upcoming",
        label: "Sắp diễn ra",
        matches: ({ status }: CandidateInterview) => status === "upcoming",
    },
    {
        id: "completed",
        label: "Đã hoàn thành",
        matches: ({ status }: CandidateInterview) =>
            status === "completed" || status === "offer",
    },
    {
        id: "rescheduled",
        label: "Dời lịch",
        matches: ({ status }: CandidateInterview) => status === "rescheduled",
    },
] as const;

function downloadCalendarEvent(interview: CandidateInterview) {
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

function CandidateInterviewsPage() {
    const [params, setParams] = useSearchParams();
    const activeFilter =
        filters.find(({ id }) => id === params.get("status")) ?? filters[0];
    const calendarView = params.get("view") === "calendar";
    const selected = interviews.find(({ id }) => id === params.get("id"));
    const visible = interviews.filter(activeFilter.matches);

    function update(name: string, value: string, replace = false) {
        const next = new URLSearchParams(params);
        if (value) next.set(name, value);
        else next.delete(name);
        setParams(next, { replace });
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <div>
                    <span className={styles.eyebrow}>
                        <CalendarDays size={16} /> Lịch ứng viên
                    </span>
                    <h1>Lịch phỏng vấn của tôi</h1>
                    <p>Xem thời gian, hình thức và ghi chú cho từng buổi phỏng vấn.</p>
                </div>
                <p className={styles.timezone}>
                    GMT+07 · Giờ Việt Nam <span>Dữ liệu minh họa</span>
                </p>
            </header>

            {nextInterview && (
                <NextInterview
                    interview={nextInterview}
                    onDetails={() => update("id", nextInterview.id)}
                    onDownload={() => downloadCalendarEvent(nextInterview)}
                />
            )}

            <div className={styles.toolbar}>
                <div
                    className={styles.filters}
                    role="group"
                    aria-label="Trạng thái phỏng vấn"
                >
                    {filters.map(({ id, label, matches }) => (
                        <button
                            type="button"
                            key={id}
                            aria-pressed={id === activeFilter.id}
                            onClick={() => update("status", id === "all" ? "" : id)}
                        >
                            {label} ({interviews.filter(matches).length})
                        </button>
                    ))}
                </div>
                <div
                    className={styles.views}
                    role="group"
                    aria-label="Cách hiển thị lịch"
                >
                    <button
                        type="button"
                        aria-pressed={!calendarView}
                        onClick={() => update("view", "")}
                    >
                        <List size={16} /> Danh sách
                    </button>
                    <button
                        type="button"
                        aria-pressed={calendarView}
                        onClick={() => update("view", "calendar")}
                    >
                        <CalendarDays size={16} /> Lịch tháng
                    </button>
                </div>
            </div>

            <div className={styles.columns}>
                <div className={styles.list}>
                    {calendarView ? (
                        <InterviewCalendar
                            interviews={visible}
                            onSelect={(id) => update("id", id)}
                        />
                    ) : visible.length ? (
                        visible.map((interview) => (
                            <InterviewCard
                                key={interview.id}
                                interview={interview}
                                onSelect={() => update("id", interview.id)}
                                onDownload={() => downloadCalendarEvent(interview)}
                            />
                        ))
                    ) : (
                        <p
                            className={styles.empty}
                            role="status"
                        >
                            Chưa có buổi phỏng vấn ở trạng thái này.
                        </p>
                    )}
                </div>

                <InterviewPreparation />
            </div>

            {selected && (
                <InterviewDetails
                    interview={selected}
                    onClose={() => update("id", "", true)}
                />
            )}
        </div>
    );
}

export default CandidateInterviewsPage;
