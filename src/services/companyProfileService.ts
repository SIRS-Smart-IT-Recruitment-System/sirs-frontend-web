
import { isAxiosError } from "axios";
import api, { isLegacyProfileError } from "./api";
import type {
    CompanyProfileRequest,
    CompanyProfileResponse,
} from "../types/authTypes";

// Tạo hồ sơ doanh nghiệp
export const createCompanyProfile = async (
    data: CompanyProfileRequest
): Promise<CompanyProfileResponse> => {
    const response = await api.post<CompanyProfileResponse>(
        "/api/v1/company/profile/create",
        data,
        { timeout: 15000 }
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
