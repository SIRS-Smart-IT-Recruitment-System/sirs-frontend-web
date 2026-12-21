import { gitAnalysisService, type VerifiedCandidate } from "./gitAnalysisService";
import { jobService, type CompanyJobItem } from "./jobService";
import { canonicalSkill, skillsInText } from "../features/company/jobs/jobSkills";
import type { Application, RecruitmentData } from "../types/recruitmentTypes";

type CandidateProfile = Omit<Application, "job" | "matchedJobTitle" | "matchScore" | "isRelevant" | "matchedSkills" | "missingSkills">;

function toProfile(c: VerifiedCandidate): CandidateProfile {
    return {
        id: c.candidateId,
        candidateId: c.candidateId,
        name: c.githubUsername,
        skills: c.skills ?? [],
        cvSummary: c.profileUrl || null,
        stage: "Chờ duyệt",
        submitted: c.analyzedAt?.slice(0, 10) ?? "",
        gitReport: c.overallScore != null
            ? { state: "available", score: Math.round(c.overallScore) }
            : { state: ["PROCESSING", "PENDING"].includes(c.status) ? "processing" : "unavailable" },
    };
}

function prepareJob(job: CompanyJobItem) {
    const requirements = job.requiredSkills.filter(skill => skill.trim());
    const labels = requirements.length ? requirements : skillsInText(job.title);
    const skills = new Map(labels.map(label => [canonicalSkill(label), label]));
    return { title: job.title, skills };
}

function matchProfile(profile: CandidateProfile, jobs: ReturnType<typeof prepareJob>[]): Application {
    const skills = new Set(profile.skills.map(canonicalSkill));
    let title = "Chưa có vị trí phù hợp";
    let bestScore = 0;
    let matchedSkills: string[] = [];
    let missingSkills: string[] = [];
    for (const job of jobs) {
        const matched: string[] = [];
        const missing: string[] = [];
        for (const [key, label] of job.skills) {
            (skills.has(key) ? matched : missing).push(label);
        }
        if (!matched.length) continue;
        const coverage = Math.min(1, matched.length / Math.min(job.skills.size, 3));
        const gitBonus = profile.gitReport.state === "available" ? profile.gitReport.score * 0.13 : 8;
        const score = Math.min(98, Math.round(65 + coverage * 20 + gitBonus));
        if (score > bestScore) {
            title = job.title;
            bestScore = score;
            matchedSkills = matched;
            missingSkills = missing;
        }
    }
    return { ...profile, job: title, matchedJobTitle: title, isRelevant: bestScore > 0, matchScore: bestScore, matchedSkills, missingSkills };
}

function readDirectory(key: string): RecruitmentData | null {
    try {
        const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
        return Array.isArray(data?.applications) && Array.isArray(data?.interviews) ? data : null;
    } catch {
        return null;
    }
}

export async function loadRecruiterSample(signal: AbortSignal): Promise<{ key: string; data: RecruitmentData }> {
    // Cached identities and meetings survive job edits. Only matching is derived from the current catalog.
    const key = "sirs.recruiter.live.candidates.v2";
    const cached = readDirectory(key);
    const [profiles, catalog] = await Promise.all([
        cached?.applications ?? gitAnalysisService.getVerifiedCandidates().then(items => items.map(toProfile)),
        jobService.getMatchingJobCatalog(signal),
    ]);
    signal.throwIfAborted();
    const jobs = catalog.jobs.map(prepareJob);
    const previousJobs = new Map(cached?.applications.map(a => [a.id, a.job]));
    const data: RecruitmentData = {
        openJobs: jobs.map(job => job.title),
        jobSource: catalog.source,
        companyJobTotal: catalog.companyTotal,
        companyJobs: catalog.companyJobs,
        interviewers: cached?.interviewers ?? ["Ban Kỹ Thuật", "Bộ Phận Tuyển Dụng"],
        applications: profiles.map(profile => matchProfile(profile, jobs)),
        interviews: (cached?.interviews ?? []).map(meeting => ({
            ...meeting,
            jobAtScheduling: meeting.jobAtScheduling ?? previousJobs.get(meeting.applicationId),
        })),
    };
    try {
        saveRecruiterSample(key, data);
    } catch (error) {
        if (!(error instanceof DOMException && error.name === "QuotaExceededError")) throw error;
    }
    return { key, data };
}

export function saveRecruiterSample(key: string, data: RecruitmentData) {
    sessionStorage.setItem(key, JSON.stringify(data));
}
