import { isAxiosError } from "axios";
import api from "./api";
import { getCompanyProfile } from "./companyProfileService";
import type { RecruiterProfileResponse } from "../types/authTypes";

const profilePath = "/api/v1/recruiters/profile";

export async function getRecruiterProfile() {
    const response = await api.get<RecruiterProfileResponse>(profilePath, { timeout: 12000 });
    return response.data;
}

export async function createRecruiterProfile(companyId: string) {
    const response = await api.post<RecruiterProfileResponse>(
        `${profilePath}/create`, { companyId }, { timeout: 12000 }
    );
    return response.data;
}

export async function ensureRecruiterProfileForPosting() {
    const recruiter = await getRecruiterProfile().catch(async (error: unknown) => {
        if (!isAxiosError(error) || error.response?.status !== 404) throw error;

        const company = await getCompanyProfile().catch((cause: unknown) => {
            if (isAxiosError(cause) && cause.response?.status === 404) {
                throw new Error("Tài khoản chưa có hồ sơ doanh nghiệp. Hãy hoàn tất hồ sơ trước khi đăng tin.");
            }
            throw cause;
        });
        if (!company?.companyId) {
            throw new Error("Không xác định được doanh nghiệp của tài khoản. Hãy kiểm tra trang Hồ sơ doanh nghiệp.");
        }

        try {
            return await createRecruiterProfile(company.companyId);
        } catch (cause) {
            // A setup request in another tab may already have created the profile.
            if (isAxiosError(cause) && cause.response?.status === 409) return getRecruiterProfile();
            throw cause;
        }
    });

    if (!recruiter?.recruiterId || !recruiter.companyId) {
        throw new Error("Hồ sơ nhà tuyển dụng chưa liên kết doanh nghiệp. Hãy kiểm tra mục Đội ngũ trong Hồ sơ doanh nghiệp.");
    }
}

export async function updateRecruiterProfile(companyId: string) {
    const response = await api.put<RecruiterProfileResponse>(profilePath, { companyId });
    return response.data;
}

export async function getCompanyRecruiters(companyId: string) {
    const response = await api.get<RecruiterProfileResponse[]>(
        `${profilePath}/company/${encodeURIComponent(companyId)}`
    );
    return response.data;
}
