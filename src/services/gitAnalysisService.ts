import api from "./api";

export interface GithubAccount {
    id: string;
    candidateId: string;
    githubUsername: string;
    profileUrl: string;
    avatarUrl?: string;
    connectedAt: string;
    updatedAt: string;
}

export interface GithubRepository {
    id: string;
    githubRepoId: number;
    repoName: string;
    fullName: string;
    repoUrl: string;
    description: string;
    primaryLanguage: string;
    starsCount: number;
    forksCount: number;
    isFork: boolean;
    isSelected: boolean;
    candidateCommitRatio: number;
    candidateCommitCount: number;
    totalCommitCount: number;
    hasReadme: boolean;
    hasTests: boolean;
    hasCiCd: boolean;
    languagesJson: string;
    repoScore: number;
    pushedAt: string;
    syncedAt: string;
}

export interface ReportSummary {
    feedbackSource?: "openai" | "rules";
    scoringVersion?: number;
    evaluatedReposCount?: number;
    strengths?: string[];
    weaknesses?: string[];
    recommendation?: string;
}

export interface GitVerificationReport {
    id: string;
    candidateId: string;
    status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
    overallScore: number;
    contributionScore: number;
    bestPracticeScore: number;
    consistencyScore: number;
    complexityScore: number;
    summaryJson: string;
    analyzedAt: string;
    evaluatedRepositories: GithubRepository[];
}

export interface GithubConnectSuccessResponse {
    account: GithubAccount;
    repositories: GithubRepository[];
}

export interface GitAnalysisStatus {
    account: GithubAccount | null;
    repositories: GithubRepository[];
    report: GitVerificationReport | null;
}

export interface VerifiedCandidate {
    candidateId: string;
    githubUsername: string;
    profileUrl: string;
    avatarUrl?: string;
    skills: string[];
    overallScore?: number;
    status: string;
    analyzedAt?: string;
}

export const gitAnalysisService = {
    getStatus: async (candidateId: string, signal?: AbortSignal) => {
        const response = await api.get<GitAnalysisStatus>(`/api/v1/git/status/${candidateId}`, {
            signal,
            timeout: 12000,
        });
        return response.data;
    },

    getOAuthAuthorizeUrl: async (signal: AbortSignal) => {
        const response = await api.get<{ authorizeUrl: string }>("/api/v1/git/oauth/authorize-url", {
            signal,
            timeout: 12000,
        });
        return response.data;
    },

    handleOAuthCallback: async (candidateId: string, code: string, state: string) => {
        const response = await api.post<GithubConnectSuccessResponse>(
            "/api/v1/git/oauth/callback",
            { candidateId, code, state },
            { timeout: 20000 }
        );
        return response.data;
    },

    syncRepositories: async (candidateId: string) => {
        const response = await api.post<GithubRepository[]>(`/api/v1/git/sync/${candidateId}`);
        return response.data;
    },

    getRepositories: async (candidateId: string) => {
        const response = await api.get<GithubRepository[]>(`/api/v1/git/repos/${candidateId}`);
        return response.data;
    },

    selectRepositories: async (candidateId: string, selectedRepoIds: string[]) => {
        const response = await api.put<GithubRepository[]>("/api/v1/git/repos/select", {
            candidateId,
            selectedRepoIds,
        });
        return response.data;
    },

    analyzeGit: async (candidateId: string, selectedRepoIds?: string[]) => {
        const response = await api.post<GitVerificationReport>(`/api/v1/git/analyze/${candidateId}`, {
            selectedRepoIds,
        });
        return response.data;
    },

    getMyCompletedReports: async (offset: number, signal: AbortSignal) => {
        const { data } = await api.get<{ reports: GitVerificationReport[]; hasMore: boolean }>(
            "/api/v1/git/reports/me", { params: { offset }, signal, timeout: 12000 }
        );
        if (!Array.isArray(data?.reports)) throw new Error("Không tải được danh sách báo cáo Git.");
        return data;
    },

    getLatestReport: async (candidateId: string) => {
        const response = await api.get<GitVerificationReport>(`/api/v1/git/report/${candidateId}`);
        return response.data;
    },

    getVerifiedCandidates: async () => {
        const response = await api.get<VerifiedCandidate[]>("/api/v1/git/candidates");
        return response.data;
    },

    disconnectGithub: async () => {
        const response = await api.delete<{ message: string }>("/api/v1/git/disconnect");
        return response.data;
    },
};
