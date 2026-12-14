export type InterviewStatus = "upcoming" | "completed" | "offer" | "rescheduled";
export type CalendarStatus = "PENDING" | "SYNCED" | "FAILED" | "CANCELLED";

export interface CandidateInterview {
    id: string;
    jobId: string;
    company: string;
    position: string;
    round: string;
    startsAt: number;
    duration: number;
    status: InterviewStatus;
    calendarStatus?: CalendarStatus | null;
    format: string;
    meetingUrl?: string;
    panel: { name: string; role: string; initials: string }[];
    notes: string;
    preparation?: string;
}
