import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
    Button,
    Input,
    Modal,
    Dropdown,
    Textarea,
} from "../../../../components/common";
import { JOB_STATUS_OPTIONS } from "../../../../constants/candidateJobStatus";
import { getSessionAccountName, getSessionAvatarUrl } from "../../../../services/authService";
import { apiErrorMessage } from "../../../../services/api";
import { saveCandidateProfileWithFiles } from "../../../../services/candidateProfileService";
import type {
    CandidateJobStatus,
    CandidateProfileAttachments as Attachments,
    CandidateProfileRequest,
    CandidateProfileResponse,
} from "../../../../types/authTypes";
import CandidateProfileAttachments from "../candidate-profile-attachments/CandidateProfileAttachments";

import styles from "./EditCandidateModal.module.css";

interface EditCandidateModalProps {
    profile: CandidateProfileResponse | null;
    hasAvatar: boolean;
    onClose: () => void;
    onSaved: (profile: CandidateProfileResponse, attachmentWarning: string) => void;
}

function EditCandidateModal({ profile, hasAvatar, onClose, onSaved }: EditCandidateModalProps) {
    const [form, setForm] = useState({
        name: profile?.name ?? getSessionAccountName() ?? "",
        phoneNumber: profile?.phoneNumber ?? "",
        bio: profile?.bio ?? "",
        jobStatus: profile?.jobStatus ?? "",
    });
    const [files, setFiles] = useState<Attachments>({});
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    function handleChange(
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setError("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving) return;

        const data: CandidateProfileRequest = {
            name: form.name.trim(),
            phoneNumber: form.phoneNumber.trim() || undefined,
            bio: form.bio.trim(),
            jobStatus: (form.jobStatus || undefined) as CandidateJobStatus | undefined,
            cvUrl: profile?.cvUrl?.trim(),
            avatarUrl: profile?.avatarUrl?.trim() || getSessionAvatarUrl(),
        };

        if (!data.name) {
            setError("Vui lòng nhập họ và tên.");
            return;
        }

        setSaving(true);
        setError("");
        try {
            const { profile: saved, attachmentWarning } = await saveCandidateProfileWithFiles(data, files, profile);
            onSaved(saved, attachmentWarning);
        } catch (cause) {
            setError(apiErrorMessage(cause, "Không thể lưu hồ sơ. Vui lòng thử lại."));
            setSaving(false);
        }
    }

    return (
        <Modal
            isOpen
            onClose={() => {
                if (!saving) onClose();
            }}
            title={profile ? "Chỉnh sửa hồ sơ cá nhân" : "Tạo hồ sơ cá nhân"}
            footer={
                <div className={styles.modalActions}>
                    <Button
                        variant="outline"
                        disabled={saving}
                        onClick={onClose}
                    >
                        Hủy
                    </Button>
                    <Button
                        type="submit"
                        form="edit-candidate-form"
                        loading={saving}
                    >
                        Lưu hồ sơ
                    </Button>
                </div>
            }
        >
            <form
                id="edit-candidate-form"
                className={styles.formGrid}
                onSubmit={handleSubmit}
            >
                {error && (
                    <p
                        className={styles.fullWidth}
                        role="alert"
                    >
                        {error}
                    </p>
                )}
                <Input
                    label="Họ và tên *"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
                <Input
                    label="Số điện thoại"
                    name="phoneNumber"
                    inputMode="tel"
                    autoComplete="tel"
                    pattern={String.raw`(0|\+84)[0-9]{9,10}`}
                    title="Bắt đầu bằng 0 hoặc +84, tiếp theo là 9 đến 10 chữ số."
                    value={form.phoneNumber}
                    onChange={handleChange}
                />
                <div className={styles.fullWidth}>
                    <Textarea
                        label="Giới thiệu bản thân"
                        name="bio"
                        rows={4}
                        value={form.bio}
                        onChange={handleChange}
                    />
                </div>
                <Dropdown
                    label="Trạng thái tìm việc"
                    name="jobStatus"
                    options={JOB_STATUS_OPTIONS}
                    value={form.jobStatus}
                    placeholder="Chưa cập nhật"
                    onValueChange={(value) => setForm((current) => ({
                        ...current,
                        jobStatus: value as typeof current.jobStatus,
                    }))}
                />
                <div className={styles.fullWidth}>
                    <CandidateProfileAttachments
                        files={files}
                        onChange={setFiles}
                        disabled={saving}
                        hasAvatar={hasAvatar || Boolean(getSessionAvatarUrl())}
                        hasCv={Boolean(profile?.cvUrl)}
                    />
                </div>
            </form>
        </Modal>
    );
}

export default EditCandidateModal;
