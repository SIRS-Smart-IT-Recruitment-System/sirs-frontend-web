import { isAxiosError } from "axios";
import api from "./api";

import type {
    CandidateProfileRequest,
    CandidateProfileResponse,
} from "../types/authTypes";

const profilePath = "/api/v1/candidates/profile";
const cvPath = `${profilePath}/cv`;
const avatarPath = `${profilePath}/avatar`;

let cachedProfile: {
    token: string | null;
    request: Promise<CandidateProfileResponse>;
} | undefined;

export function clearCandidateProfileCache() {
    cachedProfile = undefined;
}

export function getCandidateProfile(): Promise<CandidateProfileResponse> {
    const token = localStorage.getItem("accessToken");

    if (cachedProfile?.token === token) {
        return cachedProfile.request;
    }

    const request = api
        .get<CandidateProfileResponse>(profilePath, { timeout: 12000 })
        .then(({ data }) => {
            if (typeof data?.candidateId !== "string" || !data.candidateId.trim()) {
                throw new Error("Phản hồi hồ sơ ứng viên không đầy đủ.");
            }
            return data;
        })
        .catch((error) => {
            if (cachedProfile?.request === request) {
                clearCandidateProfileCache();
            }

            throw error;
        });

    cachedProfile = { token, request };

    return request;
}

function cacheSavedProfile(
    token: string | null,
    profile: CandidateProfileResponse
) {
    if (token === localStorage.getItem("accessToken")) {
        cachedProfile = {
            token,
            request: Promise.resolve(profile),
        };
    }

    return profile;
}

export const createCandidateProfile = async (
    data: CandidateProfileRequest
): Promise<CandidateProfileResponse> => {
    const token = localStorage.getItem("accessToken");
    const response = await api.post<CandidateProfileResponse>(`${profilePath}/create`, data)
        .catch((error: unknown) => {
            if (isAxiosError(error) && [404, 405].includes(error.response?.status ?? 0)) {
                return api.post<CandidateProfileResponse>(profilePath, data);
            }
            throw error;
        });

    return cacheSavedProfile(token, response.data);
};

export const updateCandidateProfile = async (
    data: CandidateProfileRequest
): Promise<CandidateProfileResponse> => {
    const token = localStorage.getItem("accessToken");
    const response = await api.put<CandidateProfileResponse>(
        profilePath,
        data
    );

    return cacheSavedProfile(token, response.data);
};

export async function uploadCandidateCv(file: File): Promise<void> {
    const form = new FormData();
    form.append("file", file);
    await api.postForm(cvPath, form);
    clearCandidateProfileCache();
}

export async function getCandidateCvPreview(cvUrl: string) {
    // Older profiles store the CV as a web link rather than a storage object key.
    if (/^https?:\/\//i.test(cvUrl)) return new URL(cvUrl).href;

    const { data } = await api.get<Record<string, string>>(`${cvPath}/preview`);
    // Swagger exposes a map of strings without naming the signed URL field.
    const url = [data?.previewUrl, data?.signedUrl, data?.url, ...Object.values(data ?? {})]
        .find((value) => typeof value === "string" && /^https?:\/\//i.test(value));
    if (!url) throw new Error("API không trả về đường dẫn xem CV.");
    return url;
}

export async function deleteCandidateCv() {
    await api.delete(cvPath);
    clearCandidateProfileCache();
}

export async function uploadCandidateAvatar(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.postForm<{ avatarUrl?: string }>(avatarPath, form);
    clearCandidateProfileCache();
    const avatarUrl = data?.avatarUrl?.trim();
    if (!avatarUrl) {
        throw new Error("API không trả về đường dẫn ảnh đại diện.");
    }
    localStorage.setItem("accountAvatarUrl", avatarUrl);
    return avatarUrl;
}

export async function deleteCandidateAvatar() {
    await api.delete(avatarPath);
    clearCandidateProfileCache();
    localStorage.removeItem("accountAvatarUrl");
}
