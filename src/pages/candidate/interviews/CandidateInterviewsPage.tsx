import { CalendarDays, ChevronDown, List } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { CANDIDATE_INTERVIEWS_PREVIEW } from "../../../features/candidate/interviews/candidateInterviewSchedule";
import { downloadInterviewCalendarEvent } from "../../../features/candidate/interviews/downloadInterviewCalendarEvent";
import InterviewCalendar from "../../../features/candidate/interviews/interview-calendar/InterviewCalendar";
import InterviewCard from "../../../features/candidate/interviews/interview-card/InterviewCard";
import InterviewDetails from "../../../features/candidate/interviews/interview-details/InterviewDetails";
import InterviewPreparation from "../../../features/candidate/interviews/interview-preparation/InterviewPreparation";
import {
    INTERVIEW_STATUS_GROUPS,
    getInterviewStatusGroup,
} from "../../../features/candidate/interviews/interviewStatusGroups";
import styles from "./CandidateInterviewsPage.module.css";

const interviews = CANDIDATE_INTERVIEWS_PREVIEW;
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

function CandidateInterviewsPage() {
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
            </header>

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

                {visibleGroups.length === 0 ? (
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

            <InterviewPreparation />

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
