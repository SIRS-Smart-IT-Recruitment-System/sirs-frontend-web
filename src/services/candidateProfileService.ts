import { isAxiosError } from "axios";
import api, { apiErrorMessage } from "./api";

import type {
    CandidateProfileAttachments,
    CandidateProfileRequest,
    CandidateProfileResponse,
} from "../types/authTypes";

const profilePath = "/api/v1/candidates/profile";
const cvPath = `${profilePath}/cv`;
const localAvatarPrefix = "sirs:candidate-avatar:";
const avatarPath = `${profilePath}/avatar`;

type CandidateAttachmentChanges = CandidateProfileAttachments & {
    removeAvatar?: boolean;
    removeCv?: boolean;
};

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

async function readSavedProfile(
    token: string | null,
    profile: CandidateProfileResponse
) {
    if (typeof profile?.candidateId !== "string" || !profile.candidateId.trim()) {
        if (token !== localStorage.getItem("accessToken")) {
            throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng mở lại hồ sơ.");
        }
        clearCandidateProfileCache();
        return getCandidateProfile();
    }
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
    const payload = candidateProfilePayload(data);
    const response = await api.post<CandidateProfileResponse>(`${profilePath}/create`, payload)
        .catch((error: unknown) => {
            if (isAxiosError(error) && [404, 405].includes(error.response?.status ?? 0)) {
                return api.post<CandidateProfileResponse>(profilePath, payload);
            }
            throw error;
        });

    return readSavedProfile(token, response.data);
};

export const updateCandidateProfile = async (
    data: CandidateProfileRequest
): Promise<CandidateProfileResponse> => {
    const token = localStorage.getItem("accessToken");
    const response = await api.put<CandidateProfileResponse>(
        profilePath,
        candidateProfilePayload(data)
    );

    return readSavedProfile(token, response.data);
};

function candidateProfilePayload(data: CandidateProfileRequest) {
    const avatarUrl = data.avatarUrl?.trim();
    // The backend stores an external URL in varchar(255), never image data.
    if (avatarUrl && (avatarUrl.length > 255 || !/^https?:\/\//i.test(avatarUrl))) {
        return { ...data, avatarUrl: undefined };
    }
    return { ...data, avatarUrl };
}

export function getLocalCandidateAvatar(candidateId?: string) {
    if (!candidateId) return undefined;
    try {
        const value = localStorage.getItem(localAvatarPrefix + candidateId);
        if (value && /^data:image\/(?:jpeg|png|webp);base64,/i.test(value)) return value;
    } catch {
        // Keep the server avatar available when browser storage is disabled.
    }
    return undefined;
}

async function makeAvatarDataUrl(file: File) {
    if (file.size > 10 * 1024 * 1024) throw new Error("Chọn ảnh có dung lượng tối đa 10 MB.");
    if (file.type && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        throw new Error("Chọn ảnh định dạng JPG, PNG hoặc WebP.");
    }

    const image = await createImageBitmap(file).catch(() => {
        throw new Error("Không đọc được ảnh. Hãy chọn một tệp ảnh khác.");
    });
    try {
        const scale = Math.min(1, 256 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Trình duyệt không xử lý được ảnh này.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/webp", 0.82);
    } finally {
        image.close();
    }
}

function assertCandidateSession(token: string | null) {
    if (token !== localStorage.getItem("accessToken")) {
        throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng mở lại hồ sơ.");
    }
}

async function saveAvatar(file: File, candidateId: string, token: string | null) {
    const localAvatarKey = localAvatarPrefix + candidateId;
    let avatarUrl: string;
    try {
        avatarUrl = await uploadCandidateAvatar(file);
    } catch (error) {
        if (!isAxiosError(error) || ![404, 405, 501].includes(error.response?.status ?? 0)) {
            throw error;
        }
        const avatar = await makeAvatarDataUrl(file);
        assertCandidateSession(token);
        try {
            localStorage.setItem(localAvatarKey, avatar);
        } catch {
            throw new Error("Trình duyệt không còn chỗ hoặc đang chặn lưu ảnh.");
        }
        return undefined;
    }
    assertCandidateSession(token);
    localStorage.removeItem(localAvatarKey);
    return avatarUrl;
}

export async function saveCandidateProfileWithFiles(
    data: CandidateProfileRequest,
    files: CandidateAttachmentChanges,
    existingProfile?: CandidateProfileResponse | null
) {
    const token = localStorage.getItem("accessToken");
    let profile = await (existingProfile ? updateCandidateProfile(data) : createCandidateProfile(data));
    const warnings: string[] = [];
    let uploadedCv: File | undefined;
    let refreshProfile = false;

    if (files.avatar || files.removeAvatar) {
        try {
            assertCandidateSession(token);
            if (files.avatar) {
                const avatarUrl = await saveAvatar(files.avatar, profile.candidateId, token);
                if (avatarUrl) profile = { ...profile, avatarUrl };
            } else {
                if (profile.avatarUrl?.trim() || existingProfile?.avatarUrl?.trim()) {
                    await deleteCandidateAvatar();
                }
                assertCandidateSession(token);
                localStorage.removeItem(localAvatarPrefix + profile.candidateId);
                profile = { ...profile, avatarUrl: undefined };
            }
        } catch (error) {
            const action = files.avatar ? "lưu" : "xóa";
            warnings.push(`Chưa ${action} được ảnh đại diện. ${apiErrorMessage(error, "Vui lòng thử lại.")}`);
        }
    }

    if (files.cv || files.removeCv) {
        try {
            assertCandidateSession(token);
            if (files.cv) {
                await uploadCandidateCv(files.cv);
                uploadedCv = files.cv;
                refreshProfile = true;
            } else if (profile.cvUrl?.trim() || existingProfile?.cvUrl?.trim()) {
                await deleteCandidateCv();
                profile = { ...profile, cvUrl: undefined };
                refreshProfile = true;
            }
        } catch (error) {
            const action = files.cv ? "tải lên" : "xóa";
            warnings.push(`Chưa ${action} được CV. ${apiErrorMessage(error, "Vui lòng thử lại.")}`);
        }
    }

    assertCandidateSession(token);
    if (refreshProfile) {
        try {
            profile = await getCandidateProfile();
            if (uploadedCv && !profile.cvUrl) {
                warnings.push("CV đã được gửi. Hãy tải lại hồ sơ để kiểm tra tệp vừa tải lên.");
            }
        } catch {
            warnings.push("Hãy tải lại hồ sơ để xem thay đổi mới nhất của CV.");
        }
    }
    assertCandidateSession(token);

    return { profile, attachmentWarning: warnings.join(" "), uploadedCv };
}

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

async function uploadCandidateAvatar(file: File): Promise<string> {
    const token = localStorage.getItem("accessToken");
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.postForm<{ avatarUrl?: string }>(avatarPath, form);
    clearCandidateProfileCache();
    const avatarUrl = data?.avatarUrl?.trim();
    if (!avatarUrl) {
        throw new Error("API không trả về đường dẫn ảnh đại diện.");
    }
    assertCandidateSession(token);
    localStorage.setItem("accountAvatarUrl", avatarUrl);
    return avatarUrl;
}

async function deleteCandidateAvatar() {
    const token = localStorage.getItem("accessToken");
    await api.delete(avatarPath);
    clearCandidateProfileCache();
    assertCandidateSession(token);
    localStorage.removeItem("accountAvatarUrl");
}
