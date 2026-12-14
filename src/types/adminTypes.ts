import type { CompanyVerificationStatus } from "./authTypes";

export type { CompanyVerificationStatus } from "./authTypes";

export type DashboardGranularity = "DAY" | "MONTH" | "YEAR";

export interface DashboardFilterParams {
    startDate: string;
    endDate: string;
    granularity: DashboardGranularity;
}

export interface AdminCompanyItem {
    companyId: string;
    userId: string;
    companyName: string;
    email: string;
    businessRegistrationNumber: string;
    legalRepresentative: string;
    headquartersAddress: string;
    licenseFileName?: string;
    licenseUrl?: string;
    verificationStatus: CompanyVerificationStatus;
    rejectionReason?: string;
    submittedAt: string;
    updatedAt?: string | null;
    reviewedAt?: string;
}

export type UserAccountStatus = "ACTIVE" | "LOCKED";
export type AdminManagedRole = "CANDIDATE" | "RECRUITER" | "RECRUITER_APPLICANT" | "INTERVIEW";

export interface AdminUserItem {
    userId: string;
    fullName: string;
    email: string;
    role: AdminManagedRole;
    status: UserAccountStatus;
    avatarUrl?: string;
    lockReason?: string;
    createdAt: string;
    lastLoginAt?: string;
}

export type JobModerationStatus = "ACTIVE" | "HIDDEN" | "REMOVED";

export interface AdminJobItem {
    jobId: string;
    title: string;
    companyId: string;
    companyName: string;
    category: string;
    location: string;
    salaryRange: string;
    status: JobModerationStatus;
    reportCount: number;
    reportReasons: string[];
    moderationReason?: string;
    description: string;
    requirements: string[];
    createdAt: string;
    deadline: string;
}

export interface DashboardTrendPoint {
    label: string;
    newUsers: number;
    cvSubmissions: number;
    gitAnalyses: number;
}

export interface AdminDashboardStats {
    totalUsers: number;
    totalCandidates: number;
    totalRecruiters: number;
    lockedUsers: number;
    totalCompanies: number;
    pendingCompanies: number;
    verifiedCompanies: number;
    rejectedCompanies: number;
    totalJobs: number;
    activeJobs: number;
    hiddenJobs: number;
    removedJobs: number;
    reportedJobs: number;
    totalCvSubmissions: number;
    totalGitAnalyses: number;
    trends: DashboardTrendPoint[];
    pendingCompanyQueue: AdminCompanyItem[];
    flaggedJobQueue: AdminJobItem[];
    isMockData?: boolean;
}

export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    isMockData?: boolean;
}

export interface CompanyQueryParams {
    status?: CompanyVerificationStatus | "ALL";
    keyword?: string;
    page?: number;
    pageSize?: number;
}

export interface UserQueryParams {
    role?: AdminManagedRole | "ALL";
    status?: UserAccountStatus | "ALL";
    keyword?: string;
    page?: number;
    pageSize?: number;
}

export interface JobQueryParams {
    status?: JobModerationStatus | "REPORTED" | "ALL";
    keyword?: string;
    page?: number;
    pageSize?: number;
}
