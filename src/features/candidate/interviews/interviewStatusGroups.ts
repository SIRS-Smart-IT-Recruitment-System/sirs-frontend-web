import { CalendarDays, CircleCheck, Clock3 } from "lucide-react";
import type { InterviewStatus } from "../../../types/interviewTypes";
import { INTERVIEW_STATUS_LABELS } from "./candidateInterviewSchedule";

export const INTERVIEW_STATUS_GROUPS = {
    upcoming: {
        id: "upcoming",
        label: INTERVIEW_STATUS_LABELS.upcoming,
        Icon: CalendarDays,
    },
    rescheduled: {
        id: "rescheduled",
        label: INTERVIEW_STATUS_LABELS.rescheduled,
        Icon: Clock3,
    },
    completed: {
        id: "completed",
        label: INTERVIEW_STATUS_LABELS.completed,
        Icon: CircleCheck,
    },
} as const;

export function getInterviewStatusGroup(status: InterviewStatus) {
    return INTERVIEW_STATUS_GROUPS[status === "offer" ? "completed" : status];
}
