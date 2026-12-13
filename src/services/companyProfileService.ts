
import { isAxiosError } from "axios";
import api, { isLegacyProfileError } from "./api";
import type {
    CompanyAccess,
    CompanyProfileRequest,
    CompanyProfileResponse,
} from "../types/authTypes";

let companyAccessCache: {
    token: string | null;
    verified?: CompanyAccess;
    request?: Promise<CompanyAccess>;
} | undefined;

export function clearCompanyAccessCache() {
    companyAccessCache = undefined;
}

export function getVerifiedCompanyAccess() {
    if (companyAccessCache?.token === localStorage.getItem("accessToken")) {
        return companyAccessCache.verified;
    }
}

// Tạo hồ sơ doanh nghiệp
export const createCompanyProfile = async (
    data: CompanyProfileRequest,
    registrationTicket?: string,
): Promise<CompanyProfileResponse> => {
    const endpoint = registrationTicket ? "registration" : "create";
    const response = await api.post<CompanyProfileResponse>(
        `/api/v1/company/profile/${endpoint}`,
        data,
        { timeout: 15000, headers: registrationTicket ? { "X-Company-Registration": registrationTicket } : undefined },
    );

    return response.data;
};

// Lấy hồ sơ doanh nghiệp hiện tại
export const getCompanyProfile = async (
    signal?: AbortSignal
): Promise<CompanyProfileResponse | null> => {
    try {
        const { data, status } = await api.get<CompanyProfileResponse | null>(
            "/api/v1/company/profile", { signal, timeout: 12000 }
        );
        if (status === 204 || data === null) return null;
        if (typeof data?.companyId !== "string" || !data.companyId.trim()) {
            throw new Error("Phản hồi hồ sơ doanh nghiệp thiếu mã hồ sơ.");
        }
        return data;
    } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        if (isLegacyProfileError(error, "Hồ sơ công ty chưa được khởi tạo!")) return null;
        throw error;
    }
};

export function getCompanyAccess(): Promise<CompanyAccess> {
    const token = localStorage.getItem("accessToken");
    if (companyAccessCache?.token === token) {
        if (companyAccessCache.verified) return Promise.resolve(companyAccessCache.verified);
        if (companyAccessCache.request) return companyAccessCache.request;
    }

    const entry: NonNullable<typeof companyAccessCache> = { token };
    companyAccessCache = entry;
    entry.request = api.get<CompanyAccess>("/api/v1/company/profile/access", { timeout: 12000 })
        .then(({ data }) => {
            if (!["MISSING", "PENDING", "VERIFIED", "REJECTED"].includes(data?.verificationStatus)) {
                throw new Error("Phản hồi trạng thái duyệt doanh nghiệp không hợp lệ.");
            }
            if (data.verificationStatus === "VERIFIED") entry.verified = data;
            return data;
        })
        .finally(() => { entry.request = undefined; });
    return entry.request;
}

// Cập nhật hồ sơ doanh nghiệp
export const updateCompanyProfile = async (
    data: CompanyProfileRequest
): Promise<CompanyProfileResponse> => {
    const response = await api.put<CompanyProfileResponse>(
        "/api/v1/company/profile",
        data,
        { timeout: 15000 }
    );

    return response.data;
};
