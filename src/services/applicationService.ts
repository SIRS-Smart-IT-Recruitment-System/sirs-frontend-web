import api, { apiErrorMessage } from "./api";

export interface ApplicationCv {
    file: File;
    key?: string;
}

type SubmissionResult =
    | { id: string }
    | { error: string; cv: ApplicationCv };

export async function submitApplication(jobId: string, cv: ApplicationCv, gitReportId?: string, sharedSkills?: string[]): Promise<SubmissionResult> {
    let key = cv.key;
    const uploadError = "Chưa tải được CV lên. Vui lòng thử lại.";
    const submissionError = "Đã tải CV lên nhưng chưa xác nhận được đơn ứng tuyển. Kiểm tra danh sách trước khi thử lại.";
    try {
        if (!key) {
            const form = new FormData();
            form.append("file", cv.file);
            const { data } = await api.postForm<{ key: string }>("/api/v1/candidates/profile/cv/submission", form);
            if (typeof data?.key !== "string" || !data.key.trim()) return { error: uploadError, cv };
            key = data.key;
        }

        const { data } = await api.post<{ id: string }>("/api/v1/applications", {
            jobId, cvKey: key, confirmCv: true, ...(sharedSkills ? { sharedSkills } : {}), ...(gitReportId ? { gitReportId } : {}),
        });
        if (typeof data?.id === "string" && data.id.trim()) return { id: data.id };
        return { error: submissionError, cv: { file: cv.file, key } };
    } catch (error) {
        return {
            error: apiErrorMessage(error, key ? submissionError : uploadError),
            cv: { file: cv.file, key },
        };
    }
}
