import { isAxiosError } from "axios";
import api from "./api";
import type {
    AdminCompanyItem,
    AdminDashboardStats,
    AdminJobItem,
    AdminUserItem,
    CompanyQueryParams,
    DashboardFilterParams,
    DashboardGranularity,
    DashboardTrendPoint,
    JobModerationStatus,
    JobQueryParams,
    PaginatedResult,
    UserQueryParams,
} from "../types/adminTypes";

// Stateful fallback mock data when backend /api/v1/admin/* endpoints are unavailable
const mockCompanies: AdminCompanyItem[] = [
    {
        companyId: "comp-001",
        userId: "usr-101",
        companyName: "Công ty Cổ phần Công nghệ VietTech AI",
        email: "hr@viettech-ai.vn",
        businessRegistrationNumber: "0316894512",
        legalRepresentative: "Nguyễn Minh Tuấn",
        headquartersAddress: "Tầng 12, Tòa nhà Bitexco, Quận 1, TP.HCM",
        licenseFileName: "GPKD_VietTech_AI_2026.pdf",
        licenseUrl: "https://example.com/licenses/viettech-ai.pdf",
        verificationStatus: "PENDING",
        submittedAt: "2026-11-26T09:15:00Z",
    },
    {
        companyId: "comp-002",
        userId: "usr-102",
        companyName: "Công ty TNHH Giải pháp Phần mềm Sáng Tạo",
        email: "tuyendung@sangtaosoft.vn",
        businessRegistrationNumber: "0109452387",
        legalRepresentative: "Trần Thị Thu Hà",
        headquartersAddress: "88 Láng Hạ, Quận Đống Đa, Hà Nội",
        licenseFileName: "GPKD_SangTaoSoft.pdf",
        licenseUrl: "https://example.com/licenses/sangtaosoft.pdf",
        verificationStatus: "PENDING",
        submittedAt: "2026-11-25T14:40:00Z",
    },
    {
        companyId: "comp-003",
        userId: "usr-103",
        companyName: "FPT Software Việt Nam",
        email: "careers@fptsoftware.com",
        businessRegistrationNumber: "0102100740",
        legalRepresentative: "Phạm Minh Tuấn",
        headquartersAddress: "Khu CNC Hòa Lạc, Thạch Thất, Hà Nội",
        licenseFileName: "GPKD_FPT_Software.pdf",
        licenseUrl: "https://example.com/licenses/fpt.pdf",
        verificationStatus: "VERIFIED",
        submittedAt: "2026-11-10T08:00:00Z",
        reviewedAt: "2026-11-11T10:30:00Z",
    },
    {
        companyId: "comp-004",
        userId: "usr-104",
        companyName: "Công ty TNHH Thương mại Nhanh 247",
        email: "contact@nhanh247.org",
        businessRegistrationNumber: "0319981122001",
        legalRepresentative: "Lê Quốc Bảo",
        headquartersAddress: "145 Nguyễn Văn Cừ, Quận 5, TP.HCM",
        licenseFileName: "GPKD_Nhanh247_scan.pdf",
        verificationStatus: "REJECTED",
        rejectionReason: "Bản scan giấy phép kinh doanh bị mờ mã số thuế, vui lòng tải lại bản rõ nét.",
        submittedAt: "2026-11-18T11:20:00Z",
        reviewedAt: "2026-11-19T16:05:00Z",
    },
    {
        companyId: "comp-005",
        userId: "usr-105",
        companyName: "VNG Corporation",
        email: "talent@vng.com.vn",
        businessRegistrationNumber: "0303490096",
        legalRepresentative: "Lê Hồng Minh",
        headquartersAddress: "Z06 Đường số 13, Tân Thuận Đông, Quận 7, TP.HCM",
        licenseFileName: "GPKD_VNG_Corp.pdf",
        verificationStatus: "VERIFIED",
        submittedAt: "2026-11-05T07:30:00Z",
        reviewedAt: "2026-11-05T15:00:00Z",
    },
    {
        companyId: "comp-006",
        userId: "usr-106",
        companyName: "Công ty TNHH FinTech Mekong",
        email: "admin@mekongfintech.vn",
        businessRegistrationNumber: "1801567890",
        legalRepresentative: "Võ Hoàng Nam",
        headquartersAddress: "22 Hòa Bình, Ninh Kiều, Cần Thơ",
        licenseFileName: "GPKD_MekongFinTech.pdf",
        verificationStatus: "PENDING",
        submittedAt: "2026-11-27T04:10:00Z",
    },
];

const mockUsers: AdminUserItem[] = [
    {
        userId: "usr-001",
        fullName: "Nguyễn Hoàng Anh",
        email: "hoanganh.dev@gmail.com",
        role: "CANDIDATE",
        status: "ACTIVE",
        createdAt: "2026-10-12T08:30:00Z",
        lastLoginAt: "2026-11-27T07:45:00Z",
    },
    {
        userId: "usr-002",
        fullName: "Trần Ngọc Linh",
        email: "linhtran.fe@gmail.com",
        role: "CANDIDATE",
        status: "ACTIVE",
        createdAt: "2026-10-18T10:15:00Z",
        lastLoginAt: "2026-11-26T20:10:00Z",
    },
    {
        userId: "usr-101",
        fullName: "Nguyễn Minh Tuấn (VietTech AI)",
        email: "hr@viettech-ai.vn",
        role: "RECRUITER",
        status: "ACTIVE",
        createdAt: "2026-11-26T09:10:00Z",
        lastLoginAt: "2026-11-27T06:00:00Z",
    },
    {
        userId: "usr-003",
        fullName: "Lê Văn Đức",
        email: "duc.spammer99@mailinator.com",
        role: "CANDIDATE",
        status: "LOCKED",
        lockReason: "Gửi CV spam hàng loạt tự động vào hơn 80 tin tuyển dụng không phù hợp.",
        createdAt: "2026-11-01T14:20:00Z",
        lastLoginAt: "2026-11-20T09:00:00Z",
    },
    {
        userId: "usr-103",
        fullName: "Phạm Minh Tuấn (FPT Software)",
        email: "careers@fptsoftware.com",
        role: "RECRUITER",
        status: "ACTIVE",
        createdAt: "2026-11-10T07:55:00Z",
        lastLoginAt: "2026-11-27T08:15:00Z",
    },
    {
        userId: "usr-107",
        fullName: "Hoàng Gia Huy (QuickHire Agency)",
        email: "tuyennhanh.vip@gmail.com",
        role: "RECRUITER",
        status: "LOCKED",
        lockReason: "Đăng tin tuyển dụng yêu cầu ứng viên đóng phí giữ chỗ trái quy định.",
        createdAt: "2026-11-15T11:05:00Z",
        lastLoginAt: "2026-11-22T17:30:00Z",
    },
    {
        userId: "usr-004",
        fullName: "Đặng Quốc Khánh",
        email: "khanh.backend@outlook.com",
        role: "CANDIDATE",
        status: "ACTIVE",
        createdAt: "2026-11-19T16:40:00Z",
        lastLoginAt: "2026-11-26T18:50:00Z",
    },
    {
        userId: "usr-105",
        fullName: "Lê Hồng Minh (VNG Corp)",
        email: "talent@vng.com.vn",
        role: "RECRUITER",
        status: "ACTIVE",
        createdAt: "2026-11-05T07:20:00Z",
        lastLoginAt: "2026-11-27T08:05:00Z",
    },
];

const mockJobs: AdminJobItem[] = [
    {
        jobId: "job-001",
        title: "Senior Frontend Engineer (React / TypeScript)",
        companyId: "comp-003",
        companyName: "FPT Software Việt Nam",
        category: "Frontend Development",
        location: "Hà Nội / Hybrid",
        salaryRange: "28 - 45 triệu VNĐ",
        status: "ACTIVE",
        reportCount: 0,
        reportReasons: [],
        description: "Tham gia phát triển nền tảng tuyển dụng thông minh và tối ưu trải nghiệm React 19, TypeScript.",
        requirements: [
            "3+ năm kinh nghiệm React & TypeScript",
            "Am hiểu tối ưu hiệu năng web và REST API",
            "Có tài khoản GitHub thể hiện đóng góp thực tế",
        ],
        createdAt: "2026-11-20T09:00:00Z",
        deadline: "2026-12-20",
    },
    {
        jobId: "job-002",
        title: "Việc nhẹ lương cao tại nhà 50 triệu/tháng - Không cần kinh nghiệm!!!",
        companyId: "comp-004",
        companyName: "Công ty TNHH Thương mại Nhanh 247",
        category: "Khác",
        location: "Toàn quốc / Remote",
        salaryRange: "40 - 60 triệu VNĐ",
        status: "ACTIVE",
        reportCount: 14,
        reportReasons: ["Dấu hiệu lừa đảo thu phí", "Thông tin lương không minh bạch", "Spam nhiều tin giống nhau"],
        description: "Nhận đơn hàng online tại nhà, chỉ cần chuyển khoản cọc 500k để kích hoạt tài khoản cộng tác viên.",
        requirements: ["Có điện thoại hoặc máy tính", "Nhắn tin Telegram để nhận hướng dẫn"],
        createdAt: "2026-11-25T16:30:00Z",
        deadline: "2026-12-30",
    },
    {
        jobId: "job-003",
        title: "Backend Java Spring Boot Engineer",
        companyId: "comp-005",
        companyName: "VNG Corporation",
        category: "Backend Development",
        location: "TP. Hồ Chí Minh",
        salaryRange: "30 - 50 triệu VNĐ",
        status: "ACTIVE",
        reportCount: 0,
        reportReasons: [],
        description: "Xây dựng hệ thống microservice chịu tải cao với Java 21, Spring Boot, Kafka và PostgreSQL.",
        requirements: [
            "2+ năm kinh nghiệm Java Spring Boot",
            "Kinh nghiệm thiết kế hệ thống phân tán",
        ],
        createdAt: "2026-11-22T10:15:00Z",
        deadline: "2026-12-25",
    },
    {
        jobId: "job-004",
        title: "[URGENT] Tuyển 100 CTV nhập liệu kiếm 2tr/ngày qua Zalo",
        companyId: "comp-004",
        companyName: "Công ty TNHH Thương mại Nhanh 247",
        category: "Data Entry",
        location: "Remote",
        salaryRange: "30 - 60 triệu VNĐ",
        status: "HIDDEN",
        reportCount: 9,
        reportReasons: ["Spam nội dung lặp lại", "Điều hướng ra ngoài nền tảng trái phép"],
        moderationReason: "Tạm ẩn do nghi ngờ spam và điều hướng ứng viên qua kênh ngoài không xác thực.",
        description: "Tuyển gấp cộng tác viên nhập dữ liệu online không giới hạn số lượng.",
        requirements: ["Không yêu cầu bằng cấp"],
        createdAt: "2026-11-21T13:00:00Z",
        deadline: "2026-12-15",
    },
    {
        jobId: "job-005",
        title: "AI / ML Engineer (NLP & Code Analysis)",
        companyId: "comp-001",
        companyName: "Công ty Cổ phần Công nghệ VietTech AI",
        category: "Artificial Intelligence",
        location: "TP. Hồ Chí Minh",
        salaryRange: "35 - 55 triệu VNĐ",
        status: "ACTIVE",
        reportCount: 1,
        reportReasons: ["Mô tả công việc chưa ghi rõ phúc lợi"],
        description: "Nghiên cứu mô hình đánh giá chất lượng source code và gợi ý việc làm phù hợp với kỹ năng Git.",
        requirements: [
            "Thành thạo Python, PyTorch hoặc Transformers",
            "Có kinh nghiệm triển khai API inference",
        ],
        createdAt: "2026-11-26T11:00:00Z",
        deadline: "2026-12-28",
    },
    {
        jobId: "job-006",
        title: "Đầu tư tài chính cam kết lợi nhuận 300%/tháng",
        companyId: "comp-004",
        companyName: "Công ty TNHH Thương mại Nhanh 247",
        category: "Tài chính",
        location: "Hà Nội",
        salaryRange: "100+ triệu VNĐ",
        status: "REMOVED",
        reportCount: 27,
        reportReasons: ["Lừa đảo tài chính", "Vi phạm tiêu chuẩn cộng đồng"],
        moderationReason: "Gỡ bỏ vĩnh viễn vì giả mạo tin tuyển dụng để lôi kéo đầu tư tài chính đa cấp.",
        description: "Tham gia đội nhóm tài chính sinh lời cao không rủi ro.",
        requirements: ["Vốn tối thiểu 5 triệu"],
        createdAt: "2026-11-18T08:00:00Z",
        deadline: "2026-12-01",
    },
];

function paginateItems<T>(items: T[], page = 1, pageSize = 8): PaginatedResult<T> {
    const safePage = Math.max(1, page);
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(safePage, totalPages);
    const start = (currentPage - 1) * pageSize;

    return {
        items: items.slice(start, start + pageSize),
        total,
        page: currentPage,
        pageSize,
        totalPages,
        isMockData: true,
    };
}

function deterministicMetric(seedStr: string, base: number, variance: number): number {
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        hash ^= seedStr.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 2246822507);
    hash ^= hash >>> 13;
    return base + ((hash >>> 0) % variance);
}

function parseIsoDateSafe(dateStr: string, fallback: Date): Date {
    const parsed = new Date(`${dateStr}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

function buildTrendSeries(
    startDateStr: string,
    endDateStr: string,
    granularity: DashboardGranularity
): DashboardTrendPoint[] {
    const fallbackEnd = new Date("2026-11-27T00:00:00");
    const fallbackStart = new Date("2026-05-01T00:00:00");

    let start = parseIsoDateSafe(startDateStr, fallbackStart);
    let end = parseIsoDateSafe(endDateStr, fallbackEnd);
    if (start > end) {
        [start, end] = [end, start];
    }

    const series: DashboardTrendPoint[] = [];

    if (granularity === "DAY") {
        const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
        const visibleDays = Math.min(diffDays, 14);
        const cursor = new Date(end);
        cursor.setDate(end.getDate() - (visibleDays - 1));

        for (let i = 0; i < visibleDays; i++) {
            const d = cursor.getDate().toString().padStart(2, "0");
            const m = (cursor.getMonth() + 1).toString().padStart(2, "0");
            const key = `${cursor.getFullYear()}-${m}-${d}`;
            series.push({
                label: `${d}/${m}`,
                newUsers: deterministicMetric(`u-${key}`, 14, 24),
                cvSubmissions: deterministicMetric(`cv-${key}`, 32, 48),
                gitAnalyses: deterministicMetric(`git-${key}`, 18, 30),
            });
            cursor.setDate(cursor.getDate() + 1);
        }
        return series;
    }

    if (granularity === "YEAR") {
        const startYear = Math.min(start.getFullYear(), end.getFullYear() - 3);
        const endYear = end.getFullYear();
        for (let y = startYear; y <= endYear; y++) {
            const key = `${y}`;
            series.push({
                label: key,
                newUsers: deterministicMetric(`uy-${key}`, 620, 740),
                cvSubmissions: deterministicMetric(`cvy-${key}`, 1650, 1950),
                gitAnalyses: deterministicMetric(`gity-${key}`, 920, 1280),
            });
        }
        return series;
    }

    // MONTH granularity
    const startCursor = new Date(start.getFullYear(), start.getMonth(), 1);
    const endCursor = new Date(end.getFullYear(), end.getMonth(), 1);
    const totalMonths =
        (endCursor.getFullYear() - startCursor.getFullYear()) * 12 +
        (endCursor.getMonth() - startCursor.getMonth()) +
        1;

    if (totalMonths > 12) {
        startCursor.setMonth(endCursor.getMonth() - 11);
    }

    const cursor = new Date(startCursor);
    while (cursor <= endCursor) {
        const m = (cursor.getMonth() + 1).toString().padStart(2, "0");
        const yShort = cursor.getFullYear().toString().slice(-2);
        const key = `${cursor.getFullYear()}-${m}`;
        series.push({
            label: `T${Number(m)}/${yShort}`,
            newUsers: deterministicMetric(`um-${key}`, 120, 180),
            cvSubmissions: deterministicMetric(`cvm-${key}`, 160, 140),
            gitAnalyses: deterministicMetric(`gitm-${key}`, 85, 115),
        });
        cursor.setMonth(cursor.getMonth() + 1);
    }

    return series;
}

function buildMockDashboardStats(params: DashboardFilterParams): AdminDashboardStats {
    const trends = buildTrendSeries(params.startDate, params.endDate, params.granularity);
    const sumCv = trends.reduce((acc, p) => acc + p.cvSubmissions, 0);
    const sumGit = trends.reduce((acc, p) => acc + p.gitAnalyses, 0);
    const sumNewUsers = trends.reduce((acc, p) => acc + p.newUsers, 0);

    const totalCandidates = mockUsers.filter((u) => u.role === "CANDIDATE").length + Math.round(sumNewUsers * 0.82);
    const totalRecruiters = mockUsers.filter((u) => u.role === "RECRUITER").length + Math.round(sumNewUsers * 0.18);
    const lockedUsers = mockUsers.filter((u) => u.status === "LOCKED").length;

    const pendingCompanies = mockCompanies.filter((c) => c.verificationStatus === "PENDING").length;
    const verifiedCompanies = mockCompanies.filter((c) => c.verificationStatus === "VERIFIED").length;
    const rejectedCompanies = mockCompanies.filter((c) => c.verificationStatus === "REJECTED").length;

    const activeJobs = mockJobs.filter((j) => j.status === "ACTIVE").length;
    const hiddenJobs = mockJobs.filter((j) => j.status === "HIDDEN").length;
    const removedJobs = mockJobs.filter((j) => j.status === "REMOVED").length;
    const reportedJobs = mockJobs.filter((j) => j.reportCount > 0 && j.status === "ACTIVE").length;

    return {
        totalUsers: totalCandidates + totalRecruiters,
        totalCandidates,
        totalRecruiters,
        lockedUsers,
        totalCompanies: mockCompanies.length,
        pendingCompanies,
        verifiedCompanies,
        rejectedCompanies,
        totalJobs: mockJobs.length,
        activeJobs,
        hiddenJobs,
        removedJobs,
        reportedJobs,
        totalCvSubmissions: sumCv,
        totalGitAnalyses: sumGit,
        trends,
        pendingCompanyQueue: mockCompanies.filter((c) => c.verificationStatus === "PENDING"),
        flaggedJobQueue: mockJobs
            .filter((j) => j.reportCount > 0 && j.status !== "REMOVED")
            .sort((a, b) => b.reportCount - a.reportCount),
        isMockData: true,
    };
}

function isAdminEndpointUnavailable(error: unknown) {
    return isAxiosError(error) && [404, 405, 501].includes(error.response?.status ?? 0);
}

function readAdminPage<T>(data: PaginatedResult<T>) {
    if (!Array.isArray(data?.items)) throw new Error("API quản trị trả về danh sách không hợp lệ.");
    return { ...data, isMockData: false };
}

export const adminService = {
    getDashboardStats: async (
        params: DashboardFilterParams = {
            startDate: "2026-05-01",
            endDate: "2026-11-27",
            granularity: "MONTH",
        }
    ): Promise<AdminDashboardStats> => {
        try {
            const response = await api.get<AdminDashboardStats>("/api/v1/admin/dashboard", {
                params,
            });
            if (!Array.isArray(response.data?.trends) || !Array.isArray(response.data.pendingCompanyQueue)
                || !Array.isArray(response.data.flaggedJobQueue)) {
                throw new Error("API quản trị trả về dữ liệu thống kê không hợp lệ.");
            }
            return { ...response.data, isMockData: false };
        } catch (error) {
            if (!isAdminEndpointUnavailable(error)) throw error;
            return buildMockDashboardStats(params);
        }
    },

    getCompanies: async (params: CompanyQueryParams = {}): Promise<PaginatedResult<AdminCompanyItem>> => {
        try {
            const response = await api.get<PaginatedResult<AdminCompanyItem>>("/api/v1/admin/companies", {
                params,
            });
            return readAdminPage(response.data);
        } catch (error) {
            if (!isAdminEndpointUnavailable(error)) throw error;
            const keyword = (params.keyword || "").trim().toLowerCase();
            const status = params.status || "ALL";

            const filtered = mockCompanies.filter((item) => {
                const matchStatus = status === "ALL" || item.verificationStatus === status;
                const matchKeyword =
                    !keyword ||
                    item.companyName.toLowerCase().includes(keyword) ||
                    item.businessRegistrationNumber.toLowerCase().includes(keyword) ||
                    item.legalRepresentative.toLowerCase().includes(keyword) ||
                    item.email.toLowerCase().includes(keyword);
                return matchStatus && matchKeyword;
            });

            return paginateItems(filtered, params.page, params.pageSize);
        }
    },

    verifyCompany: async (
        companyId: string,
        decision: "VERIFIED" | "REJECTED",
        rejectionReason?: string,
        isMockData = false
    ): Promise<AdminCompanyItem> => {
        if (!isMockData) {
            const response = await api.put<AdminCompanyItem>(`/api/v1/admin/companies/${encodeURIComponent(companyId)}/verify`, {
                verificationStatus: decision,
                rejectionReason,
            });
            return response.data;
        }
        const target = mockCompanies.find((company) => company.companyId === companyId);
        if (!target) throw new Error("Không tìm thấy doanh nghiệp trong dữ liệu minh họa.");
        target.verificationStatus = decision;
        target.rejectionReason = decision === "REJECTED" ? rejectionReason : undefined;
        target.reviewedAt = new Date().toISOString();
        return { ...target };
    },

    getUsers: async (params: UserQueryParams = {}): Promise<PaginatedResult<AdminUserItem>> => {
        try {
            const response = await api.get<PaginatedResult<AdminUserItem>>("/api/v1/admin/users", {
                params,
            });
            return readAdminPage(response.data);
        } catch (error) {
            if (!isAdminEndpointUnavailable(error)) throw error;
            const keyword = (params.keyword || "").trim().toLowerCase();
            const role = params.role || "ALL";
            const status = params.status || "ALL";

            const filtered = mockUsers.filter((user) => {
                const matchRole = role === "ALL" || user.role === role;
                const matchStatus = status === "ALL" || user.status === status;
                const matchKeyword =
                    !keyword ||
                    user.fullName.toLowerCase().includes(keyword) ||
                    user.email.toLowerCase().includes(keyword);
                return matchRole && matchStatus && matchKeyword;
            });

            return paginateItems(filtered, params.page, params.pageSize);
        }
    },

    updateUserLockStatus: async (
        userId: string,
        action: "LOCK" | "UNLOCK",
        reason?: string,
        isMockData = false
    ): Promise<AdminUserItem> => {
        if (!isMockData) {
            const endpoint = `/api/v1/admin/users/${encodeURIComponent(userId)}/${action === "LOCK" ? "lock" : "unlock"}`;
            const response = await api.patch<AdminUserItem>(endpoint, { reason });
            return response.data;
        }
        const target = mockUsers.find((user) => user.userId === userId);
        if (!target) throw new Error("Không tìm thấy người dùng trong dữ liệu minh họa.");
        target.status = action === "LOCK" ? "LOCKED" : "ACTIVE";
        target.lockReason = action === "LOCK" ? reason : undefined;
        return { ...target };
    },

    getJobs: async (params: JobQueryParams = {}): Promise<PaginatedResult<AdminJobItem>> => {
        try {
            const response = await api.get<PaginatedResult<AdminJobItem>>("/api/v1/admin/jobs", {
                params,
            });
            return readAdminPage(response.data);
        } catch (error) {
            if (!isAdminEndpointUnavailable(error)) throw error;
            const keyword = (params.keyword || "").trim().toLowerCase();
            const status = params.status || "ALL";

            const filtered = mockJobs.filter((job) => {
                const matchStatus =
                    status === "ALL"
                        ? true
                        : status === "REPORTED"
                          ? job.reportCount > 0
                          : job.status === status;
                const matchKeyword =
                    !keyword ||
                    job.title.toLowerCase().includes(keyword) ||
                    job.companyName.toLowerCase().includes(keyword) ||
                    job.category.toLowerCase().includes(keyword);
                return matchStatus && matchKeyword;
            });

            return paginateItems(filtered, params.page, params.pageSize);
        }
    },

    moderateJob: async (
        jobId: string,
        status: JobModerationStatus,
        reason?: string,
        isMockData = false
    ): Promise<AdminJobItem> => {
        if (!isMockData) {
            const response = await api.patch<AdminJobItem>(`/api/v1/admin/jobs/${encodeURIComponent(jobId)}/moderate`, {
                status,
                reason,
            });
            return response.data;
        }
        const target = mockJobs.find((job) => job.jobId === jobId);
        if (!target) throw new Error("Không tìm thấy tin tuyển dụng trong dữ liệu minh họa.");
        target.status = status;
        target.moderationReason = status === "ACTIVE" ? undefined : reason;
        return { ...target };
    },
};
