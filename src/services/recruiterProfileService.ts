import api from "./api";
import type { RecruiterProfileResponse } from "../types/authTypes";

const profilePath = "/api/v1/recruiters/profile";

export async function getRecruiterProfile() {
    const response = await api.get<RecruiterProfileResponse>(profilePath);
    return response.data;
}

export async function createRecruiterProfile(companyId: string) {
    const response = await api.post<RecruiterProfileResponse>(`${profilePath}/create`, { companyId });
    return response.data;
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
