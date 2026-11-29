import { gitAnalysisService } from "./gitAnalysisService";
import type { Application, RecruitmentData } from "../features/recruiter/model";
import { dayKey } from "../features/recruiter/model";

// Load real candidates evaluated from backend API
export async function loadRecruiterSample(_token: string, _signal?: AbortSignal): Promise<{ key: string; data: RecruitmentData }> {
    const key = "sirs.recruiter.live.candidates.v1";
    const cached = sessionStorage.getItem(key);
    if (cached) {
        try {
            return { key, data: JSON.parse(cached) as RecruitmentData };
        } catch {
            sessionStorage.removeItem(key);
        }
    }

    try {
        const verifiedCandidates = await gitAnalysisService.getVerifiedCandidates();

        const applications: Application[] = verifiedCandidates.map((c) => {
            const hasScore = c.overallScore != null;
            return {
                id: c.candidateId,
                candidateId: c.candidateId,
                name: c.githubUsername,
                email: `${c.githubUsername.toLowerCase()}@github.com`,
                job: c.skills?.[0] ? `${c.skills[0]} Developer` : "Software Engineer",
                city: "Việt Nam",
                skills: c.skills && c.skills.length > 0 ? c.skills : ["Git", "GitHub"],
                cvSummary: `Ứng viên đã liên kết tài khoản GitHub: ${c.profileUrl}`,
                stage: "Chờ duyệt" as const,
                submitted: c.analyzedAt ? c.analyzedAt.slice(0, 10) : dayKey(0),
                gitReport: hasScore
                    ? { state: "available" as const, score: Math.round(c.overallScore!) }
                    : { state: "processing" as const },
            };
        });

        const openJobs = [...new Set(applications.map((a) => a.job).filter(Boolean))];

        const data: RecruitmentData = {
            openJobs: openJobs.length ? openJobs : ["Backend Engineer", "Frontend Engineer"],
            interviewers: ["Ban Kỹ Thuật", "Bộ Phận Tuyển Dụng"],
            applications,
            interviews: [],
        };

        sessionStorage.setItem(key, JSON.stringify(data));
        return { key, data };
    } catch (error) {
        console.error("Lỗi khi tải danh sách ứng viên thật từ Git Service:", error);
        return {
            key,
            data: {
                openJobs: [],
                interviewers: [],
                applications: [],
                interviews: [],
            },
        };
    }
}

export function saveRecruiterSample(key: string, data: RecruitmentData) {
    sessionStorage.setItem(key, JSON.stringify(data));
}
