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
