import api from "./api";
<<<<<<< HEAD
import type {
    JobDetailResult,
    JobItem,
    JobSearchParams,
    JobSearchResult,
} from "../types/jobTypes";

// Dữ liệu mô phỏng dùng khi API /api/v1/jobs chưa sẵn sàng ở môi trường dev
const MOCK_JOBS: JobItem[] = [
    {
        jobId: "job-001",
        title: "Senior Frontend Developer (React / TypeScript)",
        companyId: "comp-003",
        companyName: "FPT Software Việt Nam",
        location: "Hà Nội",
        salaryRange: "28 – 42 triệu",
        jobType: "FULL_TIME",
        experienceLevel: "Senior",
        category: "Frontend Development",
        skills: ["React", "TypeScript", "CSS Modules", "REST API", "Git"],
        description:
            "Tham gia phát triển các hệ thống web quy mô lớn cho khách hàng toàn cầu, tối ưu hiệu năng giao diện và xây dựng thư viện UI chuẩn hóa.",
        requirements: [
            "Tối thiểu 3 năm kinh nghiệm với React và TypeScript.",
            "Hiểu sâu về state management, tối ưu render và responsive UI.",
            "Có kinh nghiệm làm việc theo quy trình Agile/Scrum và Git flow.",
        ],
        benefits: [
            "Thưởng tháng 13 + thưởng hiệu suất dự án.",
            "Bảo hiểm sức khỏe cao cấp cho nhân viên và người thân.",
            "Làm việc hybrid linh hoạt 2 ngày/tuần.",
        ],
        deadline: "2026-12-30",
        createdAt: "2026-11-24T08:00:00Z",
        status: "ACTIVE",
    },
    {
        jobId: "job-002",
        title: "Backend Java Spring Boot Engineer",
        companyId: "comp-005",
        companyName: "VNG Corporation",
        location: "TP.HCM",
        salaryRange: "25 – 38 triệu",
        jobType: "FULL_TIME",
        experienceLevel: "Middle",
        category: "Backend Development",
        skills: ["Java", "Spring Boot", "PostgreSQL", "Redis", "Docker"],
        description:
            "Thiết kế và vận hành các microservice chịu tải cao phục vụ hàng triệu người dùng mỗi ngày.",
        requirements: [
            "Thành thạo Java 17+, Spring Boot, JPA/Hibernate.",
            "Có kinh nghiệm thiết kế RESTful API và tối ưu truy vấn SQL.",
            "Ưu tiên ứng viên biết Docker, Kafka hoặc Redis.",
        ],
        benefits: [
            "Gói thu nhập cạnh tranh, review lương 2 lần/năm.",
            "Cung cấp MacBook Pro và màn hình làm việc.",
            "Câu lạc bộ thể thao, pantry miễn phí tại văn phòng.",
        ],
        deadline: "2026-12-25",
        createdAt: "2026-11-22T09:30:00Z",
        status: "ACTIVE",
    },
    {
        jobId: "job-003",
        title: "AI / Machine Learning Engineer (NLP & LLM)",
        companyId: "comp-001",
        companyName: "Công ty Cổ phần Công nghệ VietTech AI",
        location: "TP.HCM",
        salaryRange: "30 – 50 triệu",
        jobType: "FULL_TIME",
        experienceLevel: "Middle",
        category: "AI & Data Science",
        skills: ["Python", "PyTorch", "NLP", "FastAPI", "RAG"],
        description:
            "Xây dựng pipeline trích xuất thông tin CV, đối sánh kỹ năng và đánh giá năng lực mã nguồn GitHub bằng mô hình ngôn ngữ.",
        requirements: [
            "Kinh nghiệm thực tế với Python, PyTorch hoặc HuggingFace.",
            "Hiểu về embedding, vector search và đánh giá mô hình NLP.",
            "Có khả năng triển khai API inference với FastAPI.",
        ],
        benefits: [
            "Được đầu tư GPU server phục vụ nghiên cứu và fine-tune.",
            "Phụ cấp ăn trưa, gửi xe và du lịch công ty hằng năm.",
        ],
        deadline: "2026-12-28",
        createdAt: "2026-11-25T10:00:00Z",
        status: "ACTIVE",
    },
    {
        jobId: "job-004",
        title: "Fullstack Node.js / React Developer (Remote)",
        companyId: "comp-002",
        companyName: "Công ty TNHH Giải pháp Phần mềm Sáng Tạo",
        location: "Remote",
        salaryRange: "20 – 32 triệu",
        jobType: "REMOTE",
        experienceLevel: "Junior",
        category: "Fullstack Development",
        skills: ["Node.js", "React", "TypeScript", "MongoDB", "Git"],
        description:
            "Phát triển các tính năng end-to-end từ API đến giao diện người dùng cho nền tảng SaaS tuyển dụng.",
        requirements: [
            "Từ 1.5 năm kinh nghiệm làm việc với Node.js và React.",
            "Chủ động trong giao tiếp khi làm việc từ xa.",
        ],
        benefits: [
            "Làm việc 100% Remote, thời gian linh hoạt.",
            "Hỗ trợ chi phí thiết bị làm việc tại nhà.",
        ],
        deadline: "2026-12-20",
        createdAt: "2026-11-20T07:15:00Z",
        status: "ACTIVE",
    },
    {
        jobId: "job-005",
        title: "Thực tập sinh Frontend ReactJS",
        companyId: "comp-006",
        companyName: "Công ty TNHH FinTech Mekong",
        location: "Đà Nẵng",
        salaryRange: "6 – 9 triệu",
        jobType: "INTERNSHIP",
        experienceLevel: "Fresher",
        category: "Frontend Development",
        skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
        description:
            "Tham gia xây dựng giao diện dashboard tài chính dưới sự hướng dẫn trực tiếp của Senior Mentor.",
        requirements: [
            "Sinh viên năm cuối hoặc mới tốt nghiệp chuyên ngành CNTT.",
            "Nắm vững nền tảng JavaScript ES6+ và React cơ bản.",
        ],
        benefits: [
            "Cơ hội trở thành nhân viên chính thức sau 2 tháng thực tập.",
            "Hỗ trợ dấu mộc thực tập và mentor 1-1.",
        ],
        deadline: "2026-12-18",
        createdAt: "2026-11-19T14:00:00Z",
        status: "ACTIVE",
    },
];

function normalizeJobItem(raw: Record<string, unknown>): JobItem {
    const skillsRaw = raw.skills;
    const reqsRaw = raw.requirements;
    const benefitsRaw = raw.benefits;

    return {
        jobId: String(raw.jobId ?? raw.id ?? ""),
        title: String(raw.title ?? ""),
        companyId: raw.companyId ? String(raw.companyId) : undefined,
        companyName: String(raw.companyName ?? raw.company ?? "Doanh nghiệp"),
        companyLogoUrl: raw.companyLogoUrl ? String(raw.companyLogoUrl) : undefined,
        location: String(raw.location ?? "Toàn quốc"),
        salaryRange: String(raw.salaryRange ?? raw.salary ?? "Thỏa thuận"),
        jobType: raw.jobType ? String(raw.jobType) : undefined,
        experienceLevel: raw.experienceLevel ? String(raw.experienceLevel) : undefined,
        category: String(raw.category ?? "Công nghệ thông tin"),
        skills: Array.isArray(skillsRaw) ? skillsRaw.map(String) : [],
        description: String(raw.description ?? ""),
        requirements: Array.isArray(reqsRaw) ? reqsRaw.map(String) : [],
        benefits: Array.isArray(benefitsRaw) ? benefitsRaw.map(String) : undefined,
        deadline: String(raw.deadline ?? ""),
        createdAt: String(raw.createdAt ?? new Date().toISOString()),
        status: raw.status ? String(raw.status) : undefined,
    };
}

function filterMockJobs(params: JobSearchParams): JobSearchResult {
    const keyword = (params.keyword ?? "").trim().toLowerCase();
    const location = params.location && params.location !== "ALL" ? params.location : "";
    const category = params.category && params.category !== "ALL" ? params.category : "";
    const jobType = params.jobType && params.jobType !== "ALL" ? params.jobType : "";
    const experienceLevel =
        params.experienceLevel && params.experienceLevel !== "ALL" ? params.experienceLevel : "";

    const filtered = MOCK_JOBS.filter((job) => {
        if (location && job.location.toLowerCase() !== location.toLowerCase()) return false;
        if (category && job.category.toLowerCase() !== category.toLowerCase()) return false;
        if (jobType && (job.jobType ?? "").toUpperCase() !== jobType.toUpperCase()) return false;
        if (
            experienceLevel &&
            (job.experienceLevel ?? "").toLowerCase() !== experienceLevel.toLowerCase()
        ) {
            return false;
        }
        if (keyword) {
            const haystack = [
                job.title,
                job.companyName,
                job.category,
                job.location,
                ...job.skills,
            ]
                .join(" ")
                .toLowerCase();
            if (!haystack.includes(keyword)) return false;
        }
        return true;
    });

    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.max(1, params.pageSize ?? 6);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return {
        items: filtered.slice(start, start + pageSize),
        total,
        page: safePage,
        pageSize,
        totalPages,
        isMockData: true,
=======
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
>>>>>>> origin/master
    };
}

export const jobService = {
<<<<<<< HEAD
    async getJobs(params: JobSearchParams = {}): Promise<JobSearchResult> {
        const cleanParams: Record<string, string | number> = {
            page: params.page ?? 1,
            pageSize: params.pageSize ?? 6,
        };
        if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();
        if (params.location && params.location !== "ALL") cleanParams.location = params.location;
        if (params.category && params.category !== "ALL") cleanParams.category = params.category;
        if (params.jobType && params.jobType !== "ALL") cleanParams.jobType = params.jobType;
        if (params.experienceLevel && params.experienceLevel !== "ALL") {
            cleanParams.experienceLevel = params.experienceLevel;
        }

        try {
            const response = await api.get("/api/v1/jobs", { params: cleanParams });
            const payload = response.data?.data ?? response.data;

            if (Array.isArray(payload)) {
                const items = payload.map((item) => normalizeJobItem(item as Record<string, unknown>));
                const page = Number(cleanParams.page);
                const pageSize = Number(cleanParams.pageSize);
                return {
                    items,
                    total: items.length,
                    page,
                    pageSize,
                    totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
                    isMockData: false,
                };
            }

            const rawList: unknown[] = payload?.items ?? payload?.content ?? [];
            const items = rawList.map((item) => normalizeJobItem(item as Record<string, unknown>));
            const pageSize = Number(payload?.pageSize ?? payload?.size ?? cleanParams.pageSize);
            const total = Number(payload?.total ?? payload?.totalElements ?? items.length);
            const page = Number(
                payload?.page ?? (typeof payload?.number === "number" ? payload.number + 1 : cleanParams.page)
            );
            const totalPages = Math.max(
                1,
                Number(payload?.totalPages ?? Math.ceil(total / Math.max(1, pageSize)))
            );

            return {
                items,
                total,
                page,
                pageSize,
                totalPages,
                isMockData: false,
            };
        } catch (err) {
            console.warn("GET /api/v1/jobs chưa phản hồi, dùng dữ liệu mô phỏng:", err);
            return filterMockJobs(params);
        }
    },

    async getJobById(id: string): Promise<JobDetailResult> {
        try {
            const response = await api.get(`/api/v1/jobs/${encodeURIComponent(id)}`);
            const payload = response.data?.data ?? response.data;
            return {
                job: normalizeJobItem(payload as Record<string, unknown>),
                isMockData: false,
            };
        } catch (err) {
            console.warn(`GET /api/v1/jobs/${id} chưa phản hồi, tìm trong dữ liệu mô phỏng:`, err);
            const found = MOCK_JOBS.find((j) => j.jobId === id);
            if (!found) {
                throw new Error("Không tìm thấy tin tuyển dụng.");
            }
            return {
                job: found,
                isMockData: true,
            };
        }
=======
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
>>>>>>> origin/master
    },
};
