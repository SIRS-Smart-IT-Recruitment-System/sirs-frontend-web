export interface JobPreview {
    id: string;
    title: string;
    company: string;
    initials: string;
    location: string;
    salary: string;
    salaryMin: number;
    salaryMax: number;
    level: string;
    workType: string;
    category: string;
    postedAt: string;
    postedDaysAgo?: number;
    technologies?: string[];
    deadline: string;
    applicants: number;
    description: string;
    requirements: string[];
    benefits: string[];
    status: "Đang mở" | "Đã đóng" | "Bản nháp";
}
