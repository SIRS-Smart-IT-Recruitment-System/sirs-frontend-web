export interface JobItem {
    jobId: string;
    title: string;
    companyId?: string;
    companyName: string;
    companyLogoUrl?: string;
    location: string;
    salaryRange: string;
    jobType?: string;
    experienceLevel?: string;
    category: string;
    skills: string[];
    description: string;
    requirements: string[];
    benefits?: string[];
    deadline: string;
    createdAt: string;
    status?: string;
}

export interface JobSearchParams {
    keyword?: string;
    location?: string;
    category?: string;
    jobType?: string;
    experienceLevel?: string;
    page?: number;
    pageSize?: number;
}

export interface JobSearchResult {
    items: JobItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    isMockData?: boolean;
}

export interface JobDetailResult {
    job: JobItem;
    isMockData?: boolean;
}

export interface JobPreview {
    id: string;
    companyId?: string;
    title: string;
    company: string;
    initials: string;
    location: string;
    salary: string;
    salaryMin: number;
    salaryMax: number;
    salaryCurrency?: string;
    salaryAmountMin?: number;
    salaryAmountMax?: number;
    level: string;
    workType: string;
    category: string;
    postedAt: string;
    postedDaysAgo?: number;
    technologies?: string[];
    niceToHaveSkills?: string[];
    interviewRounds?: string[];
    deadline: string;
    applicants?: number;
    description: string;
    requirements: string[];
    benefits: string[];
    status: "Đang mở" | "Đã đóng" | "Bản nháp" | "Đã lên lịch";
}
