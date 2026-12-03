import { gitAnalysisService } from "./gitAnalysisService";
import type { VerifiedCandidate } from "./gitAnalysisService";
import { jobService } from "./jobService";
import type { CompanyJobItem } from "./jobService";
import { dayKey } from "../features/company/recruitment/recruitment-data/recruitmentUtils";
import type { Application, RecruitmentData } from "../types/recruitmentTypes";

// Calculate matching between a candidate and an open company job
function evaluateCandidateJobMatch(
    candidate: VerifiedCandidate,
    job: CompanyJobItem
): { matchScore: number; matchedSkills: string[]; missingSkills: string[] } {
    const candidateSkills = (candidate.skills || []).map((s) => s.trim().toLowerCase());
    const jobSkills = (job.requiredSkills || []).map((s) => s.trim());

    const matched: string[] = [];
    const missing: string[] = [];

    for (const jobSkill of jobSkills) {
        const jLower = jobSkill.toLowerCase();
        const isMatched = candidateSkills.some(
            (cSkill) =>
                cSkill === jLower ||
                cSkill.includes(jLower) ||
                jLower.includes(cSkill)
        );

        if (isMatched) {
            matched.push(jobSkill);
        } else {
            missing.push(jobSkill);
        }
    }

    // Check if job title contains candidate's skills or vice versa
    const titleLower = job.title.toLowerCase();
    for (const cSkill of candidateSkills) {
        if (cSkill.length >= 3 && titleLower.includes(cSkill)) {
            const prettySkill = cSkill.charAt(0).toUpperCase() + cSkill.slice(1);
            if (!matched.some((m) => m.toLowerCase() === cSkill)) {
                matched.push(prettySkill);
            }
        }
    }

    if (matched.length === 0) {
        return { matchScore: 0, matchedSkills: [], missingSkills: jobSkills };
    }

    // Calculate score: base on skill overlap ratio + quality bonus from Git score
    const targetKeySkillCount = Math.max(1, Math.min(jobSkills.length, 3));
    const coverage = Math.min(1.0, matched.length / targetKeySkillCount);

    const baseScore = 65 + coverage * 20; // 65 - 85
    const gitBonus = candidate.overallScore != null ? (candidate.overallScore / 100) * 13 : 8; // up to +13
    const totalScore = Math.min(98, Math.round(baseScore + gitBonus));

    return {
        matchScore: totalScore,
        matchedSkills: matched,
        missingSkills: missing,
    };
}

export async function loadRecruiterSample(
    _token: string,
    _signal?: AbortSignal
): Promise<{ key: string; data: RecruitmentData }> {
    const key = "sirs.recruiter.live.candidates.v2";
    const cached = sessionStorage.getItem(key);
    if (cached) {
        try {
            return { key, data: JSON.parse(cached) as RecruitmentData };
        } catch {
            sessionStorage.removeItem(key);
        }
    }

    try {
        const [verifiedCandidates, companyJobs] = await Promise.all([
            gitAnalysisService.getVerifiedCandidates(),
            jobService.getCompanyJobs(),
        ]);

        const applications: Application[] = verifiedCandidates.map((c) => {
            const hasScore = c.overallScore != null;

            // Find best matching open job for this candidate
            let bestJob: CompanyJobItem | null = null;
            let bestScore = 0;
            let bestMatchedSkills: string[] = [];
            let bestMissingSkills: string[] = [];

            for (const job of companyJobs) {
                const match = evaluateCandidateJobMatch(c, job);
                if (match.matchScore > bestScore) {
                    bestScore = match.matchScore;
                    bestJob = job;
                    bestMatchedSkills = match.matchedSkills;
                    bestMissingSkills = match.missingSkills;
                }
            }

            const isRelevant = bestScore > 0 && bestJob !== null;
            const assignedJobTitle = isRelevant
                ? bestJob!.title
                : "Chưa có vị trí phù hợp";

            return {
                id: c.candidateId,
                candidateId: c.candidateId,
                name: c.githubUsername,
                email: `${c.githubUsername.toLowerCase()}@github.com`,
                job: assignedJobTitle,
                matchedJobTitle: assignedJobTitle,
                matchScore: bestScore,
                matchedSkills: bestMatchedSkills,
                missingSkills: bestMissingSkills,
                isRelevant,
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

        const openJobs = companyJobs.map((j) => j.title);

        const data: RecruitmentData = {
            openJobs: openJobs.length ? openJobs : ["Backend Developer — Java", "Frontend Engineer (React)"],
            interviewers: ["Ban Kỹ Thuật", "Bộ Phận Tuyển Dụng"],
            applications,
            interviews: [],
        };

        sessionStorage.setItem(key, JSON.stringify(data));
        return { key, data };
    } catch (error) {
        console.error("Lỗi khi tải danh sách ứng viên và đối soát việc làm:", error);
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
