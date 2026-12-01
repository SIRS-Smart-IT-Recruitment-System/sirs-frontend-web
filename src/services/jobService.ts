import api from "./api";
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
    };
}

export const jobService = {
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
    },
};
