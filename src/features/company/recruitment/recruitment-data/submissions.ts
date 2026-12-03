import { dayKey } from "./recruitmentUtils";
import { type Interview, type SampleStage } from "../../../../types/recruitmentTypes";
import { COMPANY_JOB_PREVIEW_ITEMS } from "../../../../constants/jobPreviewData";

export interface Submission {
    id: string;
    candidateId: string;
    jobId: string;
    name: string;
    job: string;
    submitted: string;
    stage: SampleStage;
    cv: { name: string; url: string };
    gitScore: number | null;
}

export interface PreviewPipeline {
    enabled: boolean;
    submissions: Submission[];
    interviews: Interview[];
}

export const emptyPipeline: PreviewPipeline = { enabled: false, submissions: [], interviews: [] };

export function createPreviewPipeline(): PreviewPipeline {
    const submissions: Submission[] = COMPANY_JOB_PREVIEW_ITEMS.slice(0, 2).map((job, index) => ({
        id: "sample-submission-" + job.id,
        candidateId: "sample-candidate",
        jobId: job.id,
        name: "Ứng viên minh họa",
        job: job.title,
        submitted: dayKey(index === 0 ? -2 : -9),
        stage: index === 0 ? "Chờ duyệt" : "Đã duyệt CV",
        cv: { name: job.category + "-CV.pdf", url: "/samples/" + job.category + "-CV.pdf" },
        gitScore: null,
    }));
    const date = dayKey(-1);
    const interview: Interview = {
        id: "sample-interview-backend",
        applicationId: submissions[1].id,
        round: "Phỏng vấn kỹ thuật",
        date, start: "09:00", end: "10:00",
        status: "Đã xác nhận", format: "Tại văn phòng", location: "Phòng mẫu",
        notes: "", panel: ["Ban Kỹ Thuật"],
        evaluations: [{ score: 8, comments: "Giải thích rõ cách thiết kế API và kiểm thử.", submittedAt: date + "T10:15:00+07:00" }],
    };
    return { enabled: true, submissions, interviews: [interview] };
}

export function submissionStage(item: Submission, meetings: Interview[]): SampleStage {
    if (item.stage === "Đã từ chối") return item.stage;
    return meetings.some(m => m.applicationId === item.id && m.status !== "Đã hủy")
        ? "Phỏng vấn" : item.stage;
}
