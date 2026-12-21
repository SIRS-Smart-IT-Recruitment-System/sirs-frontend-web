import { interviewDateTime } from "../../../features/workflow/interviewTime";
import { CalendarDays, ChevronDown, List } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useRows, type Meeting } from "../../../features/workflow/workflow";
import { Connect } from "../../../features/workflow/Integrations";
import type { CandidateInterview } from "../../../types/interviewTypes";
import { downloadInterviewCalendarEvent } from "../../../features/candidate/interviews/downloadInterviewCalendarEvent";
import { CALENDAR_STATUS_LABELS } from "../../../features/candidate/interviews/candidateInterviewSchedule";
import InterviewCalendar from "../../../features/candidate/interviews/interview-calendar/InterviewCalendar";
import InterviewCard from "../../../features/candidate/interviews/interview-card/InterviewCard";
import InterviewDetails from "../../../features/candidate/interviews/interview-details/InterviewDetails";
import {
    INTERVIEW_STATUS_GROUPS,
    getInterviewStatusGroup,
} from "../../../features/candidate/interviews/interviewStatusGroups";
import styles from "./CandidateInterviewsPage.module.css";

function syncDelay(rows: Meeting[]) {
    if (rows.some(m => m.calendar_status === "PENDING")) return 6000;
    if (rows.some(m => m.calendar_status === "FAILED")) return 60000;
}

function CandidateInterviewsPage() {
    const { rows, error, loading, reload } = useRows<Meeting>("interviews", 0, syncDelay);
    const interviews: CandidateInterview[] = rows.filter(m => m.status !== "CANCELLED").map(m => ({
        id: m.id, jobId: m.job_id, company: m.company, position: m.title, round: m.round,
        startsAt: Date.parse(m.starts_at), duration: Math.round((Date.parse(m.ends_at) - Date.parse(m.starts_at)) / 60000),
        status: m.status === "COMPLETED" ? "completed" : "upcoming",
        calendarStatus: m.calendar_status,
        format: /^https:\/\//i.test(m.location) ? "Trực tuyến" : "Tại văn phòng",
        meetingUrl: /^https:\/\//i.test(m.location) ? m.location : undefined,
        panel: [], notes: (m.status === "RESCHEDULED" ? "Lịch đã thay đổi. " : "") + m.location,
    }));
    const groups = Object.values(INTERVIEW_STATUS_GROUPS).map((group) => ({
        ...group,
        interviews: interviews
            .filter(({ status }) => getInterviewStatusGroup(status).id === group.id)
            .sort((first, second) =>
                group.id === "upcoming"
                    ? first.startsAt - second.startsAt
                    : second.startsAt - first.startsAt
            ),
    }));

    const [params, setParams] = useSearchParams();
    const activeGroup = groups.find(({ id }) => id === params.get("status"));
    const calendarView = params.get("view") === "calendar";
    const selected = interviews.find(({ id }) => id === params.get("id"));
    const visibleGroups = (activeGroup ? [activeGroup] : groups).filter(
        (group) => group.interviews.length > 0
    );

    function update(name: string, value: string, replace = false) {
        const next = new URLSearchParams(params);
        if (value) next.set(name, value);
        else next.delete(name);
        setParams(next, { replace });
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <h1>Lịch phỏng vấn</h1>
                <div className={styles.calendar}>
                    <Connect provider="calendar" showCalendarLink />
                </div>
            </header>

            {rows.filter(m => m.status === "CANCELLED").map(m => (
                <p key={m.id}>
                    Đã hủy · {m.round} · {m.title} · {interviewDateTime(m.starts_at)}
                    {m.calendar_status && <> · Google Calendar · {CALENDAR_STATUS_LABELS[m.calendar_status]}</>}
                </p>
            ))}
            {error && <p role="alert">{error} <button onClick={reload}>Thử lại</button></p>}
            <section className={styles.schedule} aria-label="Lịch hẹn phỏng vấn">
                <div className={styles.toolbar}>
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
                            <List size={17} aria-hidden="true" /> Danh sách
                        </button>
                        <button
                            type="button"
                            aria-pressed={calendarView}
                            onClick={() => update("view", "calendar")}
                        >
                            <CalendarDays size={17} aria-hidden="true" /> Lịch tháng
                        </button>
                    </div>
                    <label className={styles.filter}>
                        <span>Trạng thái</span>
                        <span className={styles.select}>
                            <select
                                value={activeGroup?.id ?? ""}
                                onChange={(event) => update("status", event.target.value)}
                            >
                                <option value="">Tất cả</option>
                                {groups.map(({ id, label }) => (
                                    <option key={id} value={id}>{label}</option>
                                ))}
                            </select>
                            <ChevronDown size={16} aria-hidden="true" />
                        </span>
                    </label>
                </div>

                {loading ? <p role="status">Đang tải lịch…</p> : error ? null : visibleGroups.length === 0 ? (
                    <p className={styles.empty} role="status">
                        {activeGroup
                            ? "Chưa có buổi phỏng vấn ở trạng thái này."
                            : "Bạn chưa có lịch phỏng vấn."}
                    </p>
                ) : calendarView ? (
                    <InterviewCalendar
                        interviews={visibleGroups.flatMap((group) => group.interviews)}
                        onSelect={(id) => update("id", id)}
                    />
                ) : (
                    visibleGroups.map(({ id, label, Icon, interviews }) => (
                        <section
                            className={styles.group}
                            key={id}
                            data-status={id}
                            aria-labelledby={`interviews-${id}`}
                        >
                            <h2 id={`interviews-${id}`}>
                                <Icon size={19} aria-hidden="true" />
                                {label}
                                <span>{interviews.length} buổi</span>
                            </h2>
                            {interviews.map((interview) => (
                                <InterviewCard
                                    key={interview.id}
                                    interview={interview}
                                    onSelect={() => update("id", interview.id)}
                                />
                            ))}
                        </section>
                    ))
                )}
            </section>

            {selected && (
                <InterviewDetails
                    interview={selected}
                    onClose={() => update("id", "", true)}
                    onDownload={() => downloadInterviewCalendarEvent(selected)}
                />
            )}
        </div>
    );
}

export default CandidateInterviewsPage;
