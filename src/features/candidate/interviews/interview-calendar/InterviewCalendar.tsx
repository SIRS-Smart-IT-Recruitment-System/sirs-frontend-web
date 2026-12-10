import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
    INTERVIEW_STATUS_LABELS,
    formatInterviewTime,
    vietnamDateKey,
} from "../candidateInterviewSchedule";
import type { CandidateInterview } from "../../../../types/interviewTypes";
import { INTERVIEW_STATUS_GROUPS, getInterviewStatusGroup } from "../interviewStatusGroups";
import styles from "./InterviewCalendar.module.css";

const weekdays = [
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
    "Chủ nhật",
];
const weekdaysShort = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const monthFormat = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
});

interface InterviewCalendarProps {
    interviews: CandidateInterview[];
    onSelect: (id: string) => void;
}

function InterviewCalendar({ interviews, onSelect }: InterviewCalendarProps) {
    const [today] = useState(() => vietnamDateKey(Date.now()));
    const [month, setMonth] = useState(() => new Date(today.slice(0, 7) + "-01T00:00:00Z"));
    const year = month.getUTCFullYear();
    const monthIndex = month.getUTCMonth();
    const firstWeekday = (month.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const days = Array.from(
        { length: Math.ceil((daysInMonth + firstWeekday) / 7) * 7 },
        (_, index) => {
            return new Date(Date.UTC(year, monthIndex, index - firstWeekday + 1));
        }
    );
    const events = new Map<string, CandidateInterview[]>();
    for (const interview of interviews) {
        const date = vietnamDateKey(interview.startsAt);
        events.set(date, [...(events.get(date) ?? []), interview]);
    }

    function moveMonth(delta: number) {
        setMonth(new Date(Date.UTC(year, monthIndex + delta, 1)));
    }

    return (
        <section
            className={styles.calendar}
            aria-labelledby="interview-month-heading"
        >
            <header className={styles.header}>
                <h2
                    id="interview-month-heading"
                    aria-live="polite"
                >
                    {monthFormat.format(month)}
                </h2>
                <div>
                    <button
                        type="button"
                        onClick={() => moveMonth(-1)}
                        aria-label="Tháng trước"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setMonth(new Date(today.slice(0, 7) + "-01T00:00:00Z"))
                        }
                    >
                        Hôm nay
                    </button>
                    <button
                        type="button"
                        onClick={() => moveMonth(1)}
                        aria-label="Tháng sau"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </header>
            <div className={styles.legend}>
                <span id="interview-calendar-legend">Chú giải</span>
                <ul role="list" aria-labelledby="interview-calendar-legend">
                    {Object.values(INTERVIEW_STATUS_GROUPS).map(({ id, label, Icon }) => (
                        <li key={id} data-status={id}>
                            <Icon size={15} aria-hidden="true" /> {label}
                        </li>
                    ))}
                </ul>
            </div>
            <div className={styles.grid}>
                {weekdays.map((day, index) => (
                    <div
                        className={styles.weekday}
                        key={day}
                    >
                        <span>{day}</span>
                        <abbr title={day}>{weekdaysShort[index]}</abbr>
                    </div>
                ))}
                {days.map((day) => {
                    const key = day.toISOString().slice(0, 10);
                    return (
                        <div
                            className={styles.day}
                            key={key}
                            data-outside={day.getUTCMonth() !== monthIndex}
                        >
                            <time
                                dateTime={key}
                                aria-current={key === today ? "date" : undefined}
                            >
                                {day.getUTCDate()}
                            </time>
                            {events.get(key)?.map((interview) => {
                                const { id, Icon } = getInterviewStatusGroup(interview.status);
                                const label = [
                                    interview.company,
                                    formatInterviewTime(interview),
                                    INTERVIEW_STATUS_LABELS[interview.status],
                                ].join(", ");
                                return (
                                    <button
                                        key={interview.id}
                                        type="button"
                                        data-status={id}
                                        aria-label={label}
                                        title={label}
                                        onClick={() => onSelect(interview.id)}
                                    >
                                        <Icon size={14} aria-hidden="true" />
                                        <strong>{interview.company}</strong>
                                    </button>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default InterviewCalendar;
