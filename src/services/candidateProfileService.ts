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

export async function saveCandidateProfileWithFiles(
    data: CandidateProfileRequest,
    files: CandidateProfileAttachments,
    existingProfile?: CandidateProfileResponse | null
) {
    const token = localStorage.getItem("accessToken");
    let profile = await (existingProfile ? updateCandidateProfile(data) : createCandidateProfile(data));
    const warnings: string[] = [];

    if (files.avatar) {
        try {
            const avatar = await makeAvatarDataUrl(files.avatar);
            if (token !== localStorage.getItem("accessToken")) {
                throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng mở lại hồ sơ.");
            }
            try {
                localStorage.setItem(localAvatarPrefix + profile.candidateId, avatar);
            } catch {
                throw new Error("Trình duyệt không còn chỗ hoặc đang chặn lưu ảnh.");
            }
        } catch (error) {
            warnings.push(`Ảnh đại diện chưa được lưu. ${apiErrorMessage(error, "Vui lòng thử lại.")}`);
        }
    }

    if (files.cv) {
        let uploaded = false;
        try {
            if (token !== localStorage.getItem("accessToken")) {
                throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng mở lại hồ sơ.");
            }
            await uploadCandidateCv(files.cv);
            uploaded = true;
            profile = await getCandidateProfile();
            if (!profile.cvUrl) warnings.push("CV đã được gửi. Hãy tải lại hồ sơ để kiểm tra tệp vừa tải lên.");
        } catch (error) {
            warnings.push(uploaded
                ? "CV đã được tải lên. Hãy tải lại hồ sơ để xem tệp mới."
                : `CV chưa được tải lên. ${apiErrorMessage(error, "Vui lòng thử lại.")}`);
        }
    }

    return { profile, attachmentWarning: warnings.join(" ") };
}

export async function uploadCandidateCv(file: File) {
    const form = new FormData();
    form.append("file", file);
    await api.postForm(cvPath, form);
    clearCandidateProfileCache();
}

export async function getCandidateCvPreview() {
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
