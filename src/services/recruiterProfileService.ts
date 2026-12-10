import { isAxiosError } from "axios";
import api, { isLegacyProfileError } from "./api";
import { getCompanyProfile } from "./companyProfileService";
import type { RecruiterProfileResponse } from "../types/authTypes";

const profilePath = "/api/v1/recruiters/profile";

export async function getRecruiterProfile(signal?: AbortSignal): Promise<RecruiterProfileResponse | null> {
    try {
        const { data, status } = await api.get<RecruiterProfileResponse | null>(profilePath, { signal, timeout: 12000 });
        if (status === 204 || data === null) return null;
        if (typeof data?.recruiterId !== "string" || !data.recruiterId.trim()) {
            throw new Error("Phản hồi hồ sơ nhà tuyển dụng thiếu mã hồ sơ.");
        }
        return data;
    } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        if (isLegacyProfileError(error, "Hồ sơ Recruiter chưa được khởi tạo!")) return null;
        throw error;
    }
}

async function createRecruiterProfile(companyId: string) {
    const response = await api.post<RecruiterProfileResponse>(
        `${profilePath}/create`, { companyId }, { timeout: 12000 }
    );
    return response.data;
}

export async function linkRecruiterToCompany(companyId: string, recruiter: RecruiterProfileResponse | null) {
    if (recruiter?.companyId === companyId) return recruiter;

    let saved: RecruiterProfileResponse | null;
    if (recruiter) {
        saved = await updateRecruiterProfile(companyId);
    } else {
        try {
            saved = await createRecruiterProfile(companyId);
        } catch (error) {
            const alreadyCreated = (isAxiosError(error) && error.response?.status === 409)
                || isLegacyProfileError(error, "Tài khoản này đã tạo hồ sơ Recruiter rồi!");
            if (!alreadyCreated) throw error;
            // Another request may have created the profile since it was read.
            const current = await getRecruiterProfile();
            if (!current) throw error;
            saved = current.companyId ? current : await updateRecruiterProfile(companyId);
        }
    }

    if (!saved?.recruiterId || saved.companyId !== companyId) saved = await getRecruiterProfile();
    if (saved?.companyId !== companyId) {
        throw new Error("API chưa xác nhận liên kết với doanh nghiệp này. Hãy kiểm tra mục Đội ngũ trong hồ sơ.");
    }
    return saved;
}

export async function ensureRecruiterProfileForPosting(companyId?: string) {
    let recruiter = await getRecruiterProfile();
    if (!companyId && !recruiter?.companyId?.trim()) {
        companyId = (await getCompanyProfile())?.companyId;
        // The company endpoint can initialize the owner’s recruiter profile.
        if (companyId && !recruiter) recruiter = await getRecruiterProfile();
    }

    if (recruiter?.companyId?.trim()) {
        if (companyId && recruiter.companyId !== companyId) {
            throw new Error("Hồ sơ nhà tuyển dụng đang liên kết với doanh nghiệp khác. Hãy kiểm tra mục Đội ngũ trong hồ sơ.");
        }
        return recruiter;
    }

    if (!companyId?.trim()) {
        throw new Error("Tài khoản chưa có hồ sơ doanh nghiệp. Hãy tạo hồ sơ ở mục Doanh nghiệp trước khi đăng tin.");
    }

    return linkRecruiterToCompany(companyId, recruiter);
}

async function updateRecruiterProfile(companyId: string) {
    const response = await api.put<RecruiterProfileResponse>(profilePath, { companyId }, { timeout: 12000 });
    return response.data;
}

export async function getCompanyRecruiters(companyId: string, signal?: AbortSignal) {
    const response = await api.get<RecruiterProfileResponse[]>(
        `${profilePath}/company/${encodeURIComponent(companyId)}`, { signal, timeout: 12000 }
    );
    if (!Array.isArray(response.data)) throw new Error("Phản hồi danh sách đội ngũ không hợp lệ.");
    return response.data;
}
