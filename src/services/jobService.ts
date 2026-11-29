import api from "./api";
import { COMPANY_JOB_PREVIEW_ITEMS } from "../features/jobs/jobPreviewData";
import type { JobPreview } from "../features/jobs/jobPreviewData";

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
export function extractSkillsFromJob(job: JobPreview): string[] {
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

export const jobService = {
    async getCompanyJobs(): Promise<CompanyJobItem[]> {
        // 1. Check local session storage if recruiter created or edited jobs in CompanyJobsPage
        const localSaved = sessionStorage.getItem("sirs.company.jobs.v1");
        if (localSaved) {
            try {
                const parsed = JSON.parse(localSaved);
                if (Array.isArray(parsed) && parsed.length > 0) {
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
                    requiredSkills: j.requiredSkills?.length ? j.requiredSkills : [j.title],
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
                    requiredSkills: j.requiredSkills?.length ? j.requiredSkills : [j.title],
                    location: j.location || "Việt Nam",
                    level: j.experienceLevel || j.level || "Middle",
                    status: j.status || "OPEN",
                }));
            }
        } catch {
            // Silently fall back to company preview items
        }

        // 4. Default to company's active posted jobs
        return COMPANY_JOB_PREVIEW_ITEMS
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
};
