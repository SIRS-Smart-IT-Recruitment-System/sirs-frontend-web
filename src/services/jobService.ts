import api from "./api";
import { COMPANY_JOB_PREVIEW_ITEMS, JOB_PREVIEW_ITEMS } from "../constants/jobPreviewData";
import type { JobDraft } from "../features/jobs/company/job-form-modal/JobFormModal";
import type { JobPreview } from "../types/jobTypes";

export interface CompanyJobItem {
    id: string;
    title: string;
    category?: string;
    requiredSkills: string[];
    location?: string;
    level?: string;
    status: string;
}

// Extract standard technical skills from job title and requirements
export function extractSkillsFromJob(job: Pick<JobPreview, "title" | "category" | "requirements" | "description">): string[] {
    const text = [
        job.title,
        job.category,
        ...(job.requirements || []),
        job.description || "",
    ].join(" ").toLowerCase();

    const skillCatalog = [
        { name: "Java", keywords: ["java", "spring", "spring boot", "hibernate"] },
        { name: "Spring Boot", keywords: ["spring boot", "spring-boot", "spring"] },
        { name: "React", keywords: ["react", "reactjs", "react.js"] },
        { name: "TypeScript", keywords: ["typescript", "ts"] },
        { name: "JavaScript", keywords: ["javascript", "js", "ecmascript"] },
        { name: "Node.js", keywords: ["node", "nodejs", "node.js", "express"] },
        { name: "Python", keywords: ["python", "django", "fastapi", "flask"] },
        { name: "PostgreSQL", keywords: ["postgres", "postgresql", "sql"] },
        { name: "Docker", keywords: ["docker", "container", "containerization"] },
        { name: "Kubernetes", keywords: ["k8s", "kubernetes"] },
        { name: "Git", keywords: ["git", "github", "gitlab"] },
        { name: "REST API", keywords: ["rest", "api", "restful"] },
        { name: "UI/UX", keywords: ["ui", "ux", "figma", "design", "wireframe"] },
        { name: "QA / Testing", keywords: ["qa", "qc", "tester", "test case", "testing", "automation test"] },
        { name: "C++", keywords: ["c++", "cpp"] },
        { name: "Go", keywords: ["golang", "go"] },
        { name: "PHP", keywords: ["php", "laravel"] },
    ];

    const detected: string[] = [];
    for (const item of skillCatalog) {
        if (item.keywords.some((kw) => text.includes(kw))) {
            detected.push(item.name);
        }
    }

    if (detected.length === 0) {
        if (job.category) detected.push(job.category);
    }
    return detected;
}

function mapWorkTypeToEmploymentType(workType: string): string {
    const val = (workType || "").toLowerCase();
    if (val.includes("bán") || val.includes("part")) return "PART_TIME";
    if (val.includes("xa") || val.includes("remote")) return "REMOTE";
    if (val.includes("hybrid")) return "HYBRID";
    if (val.includes("hợp đồng") || val.includes("contract")) return "CONTRACT";
    if (val.includes("thực tập") || val.includes("intern")) return "INTERNSHIP";
    return "FULL_TIME";
}

function mapLevelToExperienceLevel(level: string): string {
    const val = (level || "").toLowerCase();
    if (val.includes("intern")) return "INTERN";
    if (val.includes("fresher")) return "FRESHER";
    if (val.includes("junior")) return "JUNIOR";
    if (val.includes("senior")) return "SENIOR";
    if (val.includes("lead")) return "LEAD";
    if (val.includes("manager") || val.includes("quản lý")) return "MANAGER";
    return "MIDDLE";
}

function parseSalaryNumbers(salaryStr: string): { min: number; max: number } {
    if (!salaryStr) return { min: 20, max: 35 };
    const matches = salaryStr.match(/\d+/g);
    if (!matches || matches.length === 0) return { min: 20, max: 35 };
    if (matches.length === 1) {
        const val = parseInt(matches[0], 10);
        return { min: val, max: val };
    }
    return {
        min: parseInt(matches[0], 10),
        max: parseInt(matches[1], 10),
    };
}

export const jobService = {
    getStoredJobs(): JobPreview[] {
        const saved = sessionStorage.getItem("sirs.company.jobs.raw.v1");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    return parsed;
                }
            } catch {
                sessionStorage.removeItem("sirs.company.jobs.raw.v1");
            }
        }
        return COMPANY_JOB_PREVIEW_ITEMS;
    },

    getCandidateJobs(): JobPreview[] {
        const jobs = new Map(JOB_PREVIEW_ITEMS.map((job) => [job.id, job]));
        for (const job of this.getStoredJobs()) {
            jobs.set(job.id, job);
        }
        return [...jobs.values()].filter((job) => job.status === "Đang mở");
    },

    saveStoredJobs(jobs: JobPreview[]) {
        sessionStorage.setItem("sirs.company.jobs.raw.v1", JSON.stringify(jobs));
        const activeItems = jobs
            .filter((j) => j.status === "Đang mở")
            .map((j) => ({
                id: j.id,
                title: j.title,
                category: j.category,
                requiredSkills: extractSkillsFromJob(j),
                location: j.location,
                level: j.level,
                status: "OPEN",
            }));
        sessionStorage.setItem("sirs.company.jobs.v1", JSON.stringify(activeItems));
        sessionStorage.removeItem("sirs.recruiter.live.candidates.v2");
    },

    async getCompanyJobs(): Promise<CompanyJobItem[]> {
        // 1. Check local session storage if recruiter created or edited jobs in CompanyJobsPage
        const localSaved = sessionStorage.getItem("sirs.company.jobs.v1");
        if (localSaved) {
            try {
                const parsed = JSON.parse(localSaved);
                if (Array.isArray(parsed)) {
                    return parsed;
                }
            } catch {
                sessionStorage.removeItem("sirs.company.jobs.v1");
            }
        }

        // 2. Try fetching from company jobs endpoint
        try {
            const res = await api.get("/api/v1/company/jobs");
            if (res.data?.content && Array.isArray(res.data.content) && res.data.content.length > 0) {
                return res.data.content.map((j: any) => ({
                    id: j.id,
                    title: j.title,
                    category: j.category || "Công nghệ thông tin",
                    requiredSkills: j.requiredSkills?.length ? j.requiredSkills : extractSkillsFromJob({ title: j.title, category: j.category, requirements: j.requirements || [], description: j.description || "" }),
                    location: j.location || "Việt Nam",
                    level: j.experienceLevel || j.level || "Middle",
                    status: j.status || "OPEN",
                }));
            }
        } catch {
            // Silently fall back to preview or public jobs
        }

        // 3. Try fetching from public jobs endpoint
        try {
            const res = await api.get("/api/v1/jobs");
            if (res.data?.content && Array.isArray(res.data.content) && res.data.content.length > 0) {
                return res.data.content.map((j: any) => ({
                    id: j.id,
                    title: j.title,
                    category: j.category || "Công nghệ thông tin",
                    requiredSkills: j.requiredSkills?.length ? j.requiredSkills : extractSkillsFromJob({ title: j.title, category: j.category, requirements: j.requirements || [], description: j.description || "" }),
                    location: j.location || "Việt Nam",
                    level: j.experienceLevel || j.level || "Middle",
                    status: j.status || "OPEN",
                }));
            }
        } catch {
            // Silently fall back to company preview items
        }

        // 4. Default to stored / preset jobs
        const stored = this.getStoredJobs();
        return stored
            .filter((j) => j.status === "Đang mở")
            .map((j) => ({
                id: j.id,
                title: j.title,
                category: j.category,
                requiredSkills: extractSkillsFromJob(j),
                location: j.location,
                level: j.level,
                status: "OPEN",
            }));
    },

    async createJob(draft: JobDraft): Promise<JobPreview> {
        const skills = extractSkillsFromJob(draft);
        const { min, max } = parseSalaryNumbers(draft.salary);
        const deadlineDate = draft.deadline && draft.deadline.includes("-")
            ? draft.deadline
            : new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

        let createdId = `job-${Date.now()}`;

        // Attempt real backend call to sirs-job-service
        try {
            const payload = {
                title: draft.title,
                description: draft.description || `Tuyển dụng vị trí ${draft.title} tại doanh nghiệp.`,
                requirements: draft.requirements.join("\n"),
                benefits: draft.benefits.join("\n"),
                location: draft.location || "Việt Nam",
                employmentType: mapWorkTypeToEmploymentType(draft.workType),
                experienceLevel: mapLevelToExperienceLevel(draft.level),
                salaryMin: min * 1000000,
                salaryMax: max * 1000000,
                salaryCurrency: "VND",
                isSalaryNegotiable: false,
                requiredSkills: skills,
                deadline: deadlineDate,
            };

            const response = await api.post("/api/v1/company/jobs", payload);
            if (response.data?.id) {
                createdId = response.data.id;
            }
        } catch (err) {
            console.warn("Backend job-service API call encountered error, persisting locally:", err);
        }

        const newJob: JobPreview = {
            id: createdId,
            title: draft.title,
            company: "Công ty của bạn",
            initials: draft.title.slice(0, 2).toUpperCase(),
            location: draft.location || "Việt Nam",
            salary: draft.salary || `${min}–${max} triệu`,
            salaryMin: min,
            salaryMax: max,
            level: draft.level || "Middle",
            workType: draft.workType || "Toàn thời gian",
            category: draft.category || "Công nghệ thông tin",
            postedAt: "Vừa đăng",
            postedDaysAgo: 0,
            deadline: draft.deadline || "30 ngày tới",
            applicants: 0,
            description: draft.description || `Tuyển dụng ${draft.title}`,
            requirements: draft.requirements,
            benefits: draft.benefits,
            status: "Đang mở",
        };

        const currentJobs = this.getStoredJobs();
        const updated = [newJob, ...currentJobs];
        this.saveStoredJobs(updated);

        return newJob;
    },

    async updateJob(id: string, draft: JobDraft): Promise<JobPreview> {
        try {
            const { min, max } = parseSalaryNumbers(draft.salary);
            const skills = extractSkillsFromJob(draft);
            const payload = {
                title: draft.title,
                description: draft.description,
                requirements: draft.requirements.join("\n"),
                benefits: draft.benefits.join("\n"),
                location: draft.location,
                employmentType: mapWorkTypeToEmploymentType(draft.workType),
                experienceLevel: mapLevelToExperienceLevel(draft.level),
                salaryMin: min * 1000000,
                salaryMax: max * 1000000,
                requiredSkills: skills,
            };
            await api.put(`/api/v1/company/jobs/${id}`, payload);
        } catch (err) {
            console.warn("Backend update error, saving locally:", err);
        }

        const currentJobs = this.getStoredJobs();
        const existing = currentJobs.find((j) => j.id === id);
        const { min, max } = parseSalaryNumbers(draft.salary);

        const updatedJob: JobPreview = {
            ...(existing || {
                id,
                company: "Công ty của bạn",
                initials: "CT",
                postedAt: "Hôm nay",
                applicants: 0,
                status: "Đang mở",
            }),
            ...draft,
            salaryMin: min,
            salaryMax: max,
        };

        const updated = currentJobs.map((j) => (j.id === id ? updatedJob : j));
        this.saveStoredJobs(updated);
        return updatedJob;
    },

    async closeJob(id: string): Promise<void> {
        try {
            await api.delete(`/api/v1/company/jobs/${id}`);
        } catch (err) {
            console.warn("Backend close error, saving locally:", err);
        }

        const currentJobs = this.getStoredJobs();
        const updated = currentJobs.map((j) => {
            if (j.id === id) {
                const nextStatus: JobPreview["status"] = j.status === "Đang mở" ? "Đã đóng" : "Đang mở";
                return { ...j, status: nextStatus };
            }
            return j;
        });
        this.saveStoredJobs(updated);
    },

    async deleteJob(id: string): Promise<void> {
        const currentJobs = this.getStoredJobs();
        const updated = currentJobs.filter((j) => j.id !== id);
        this.saveStoredJobs(updated);
    },
};
