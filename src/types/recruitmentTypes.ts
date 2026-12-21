// These labels describe the local sample only. They are not API enums.
export const sampleStages = ["Chờ duyệt", "Đã duyệt CV", "Phỏng vấn", "Đã từ chối"] as const;
export type SampleStage = typeof sampleStages[number];

export interface Application {
    id: string;
    candidateId?: string;
    name: string;
    job: string;
    matchedJobTitle: string;
    matchScore: number; // 0 - 100
    matchedSkills: string[];
    missingSkills: string[];
    isRelevant: boolean;
    skills: string[];
    cvSummary: string | null;
    gitReport: { state: "available"; score: number } | { state: "processing" | "unavailable" };
    stage: SampleStage;
    submitted: string;
}

export interface Interview {
    id: string;
    applicationId: string;
    jobAtScheduling?: string;
    evaluations?: { score: number; comments: string; submittedAt: string }[];
    round: string;
    date: string;
    start: string;
    end: string;
    format: "Trực tuyến" | "Tại văn phòng";
    location: string;
    panel: string[];
    notes: string;
    status: "Chờ xác nhận" | "Đã xác nhận" | "Đã hủy";
}

export interface RecruitmentData {
    applications: Application[];
    interviews: Interview[];
    openJobs: string[];
    jobSource?: string;
    companyJobs?: { id: string; title: string }[];
    companyJobTotal?: number;
    interviewers: string[];
}
