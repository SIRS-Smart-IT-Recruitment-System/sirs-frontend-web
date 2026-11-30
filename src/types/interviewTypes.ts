export type InterviewStatus = "upcoming" | "completed" | "offer" | "rescheduled";

export interface CandidateInterview {
    id: string;
    jobId: string;
    company: string;
    position: string;
    round: string;
    startsAt: number;
    duration: number;
    status: InterviewStatus;
    format: string;
    meetingUrl?: string;
    panel: { name: string; role: string; initials: string }[];
    notes: string;
    preparation?: string;
}
