export interface RegisterRequest {
    email: string;
    password: string;
    role: "CANDIDATE" | "RECRUITER";
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthResponse {
    id: string;
    email?: string | null;
    phoneNumber?: string | null;
    role: string;
    accessToken: string;
    provider?: string;
    avatarUrl?: string;
    fullName?: string;
}

// Đồng bộ enum với Backend
export type CandidateJobStatus =
    | "OPEN_FOR_WORK"
    | "READY_FOR_OPPORTUNITY"
    | "NOT_LOOKING";

export interface CandidateProfileRequest {
    name: string;
    phoneNumber?: string;
    bio?: string;
    cvUrl?: string;
    avatarUrl?: string;
    jobStatus?: CandidateJobStatus;
}

export interface CandidateProfileAttachments {
    avatar?: File;
    cv?: File;
}

export interface CandidateProfileResponse {
    candidateId: string;
    userId: string;
    name: string;
    bio?: string;
    phoneNumber?: string;
    cvUrl?: string;
    jobStatus?: CandidateJobStatus;
    avatarUrl?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CompanyProfileRequest {
    companyName: string;
    headquartersAddress: string;
    businessRegistrationNumber: string;
    legalRepresentative: string;
    contactEmail?: string;
}

export type CompanyVerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface CompanyAccess {
    companyName?: string | null;
    verificationStatus: CompanyVerificationStatus | "MISSING";
    rejectionReason?: string | null;
    owner: boolean;
    hasContactEmail?: boolean;
}

export interface CompanyProfileResponse {
    companyId: string;
    userId: string;
    companyName: string;
    headquartersAddress: string;
    businessRegistrationNumber: string;
    legalRepresentative: string;
    verificationStatus: CompanyVerificationStatus;
    rejectionReason?: string | null;
    contactEmail?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface RecruiterProfileResponse {
    recruiterId: string;
    userId: string;
    companyId?: string | null;
    createdAt?: string;
    updatedAt?: string;
}
