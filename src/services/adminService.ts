import api from "./api";
import type {
    AdminCompanyItem,
    AdminDashboardStats,
    AdminJobItem,
    AdminUserItem,
    CompanyQueryParams,
    DashboardFilterParams,
    JobModerationStatus,
    JobQueryParams,
    PaginatedResult,
    UserQueryParams,
} from "../types/adminTypes";

function readAdminPage<T>(data: PaginatedResult<T>) {
    if (!Array.isArray(data?.items)) throw new Error("API quản trị trả về danh sách không hợp lệ.");
    return { ...data, isMockData: false };
}

export const adminService = {
    async getDashboardStats(params: DashboardFilterParams) {
        return (await api.get<AdminDashboardStats>("/api/v1/admin/dashboard", { params })).data;
    },

    getCompanies: async (params: CompanyQueryParams = {}): Promise<PaginatedResult<AdminCompanyItem>> => {
        const response = await api.get<PaginatedResult<AdminCompanyItem>>("/api/v1/admin/companies", { params });
        return readAdminPage(response.data);
    },

    verifyCompany: async (
        company: AdminCompanyItem,
        decision: "VERIFIED" | "REJECTED",
        rejectionReason?: string,
    ): Promise<AdminCompanyItem> => {
        const response = await api.put<AdminCompanyItem>(`/api/v1/admin/companies/${encodeURIComponent(company.companyId)}/verify`, {
            verificationStatus: decision,
            rejectionReason,
            expectedUpdatedAt: company.updatedAt ?? null,
        });
        return response.data;
    },

    async getUsers(params: UserQueryParams = {}) {
        return readAdminPage((await api.get<PaginatedResult<AdminUserItem>>("/api/v1/admin/users", { params })).data);
    },
    async updateUserLockStatus(id: string, action: "LOCK" | "UNLOCK", reason?: string) {
        return (await api.patch<AdminUserItem>("/api/v1/admin/users/" + id + "/" + action.toLowerCase(), { reason })).data;
    },
    async changeRole(user: AdminUserItem) {
        const role = user.role === "INTERVIEW" ? "candidate" : "interviewer";
        return api.patch("/api/v1/admin/users/" + user.userId + "/" + role, {});
    },
    async getJobs(params: JobQueryParams = {}) {
        return readAdminPage((await api.get<PaginatedResult<AdminJobItem>>("/api/v1/admin/jobs", { params })).data);
    },
    async moderateJob(id: string, status: JobModerationStatus, reason?: string) {
        return (await api.patch<AdminJobItem>("/api/v1/admin/jobs/" + id + "/moderate", { status, reason })).data;
    },
};
