import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { isAxiosError } from "axios";

import {
    Avatar,
    Button,
    Dropdown,
    FileUpload,
    Input,
    Modal,
    Textarea,
} from "../../../../components/common";
import { JOB_STATUS_OPTIONS } from "../../../../constants/candidateJobStatus";
import {
    getSessionAccountName,
    getSessionAvatarUrl,
    getSessionPhoneNumber,
} from "../../../../services/authService";
import {
    createCandidateProfile,
    deleteCandidateAvatar,
    deleteCandidateCv,
    getCandidateProfile,
    updateCandidateProfile,
    uploadCandidateAvatar,
    uploadCandidateCv,
} from "../../../../services/candidateProfileService";
import type {
    CandidateJobStatus,
    CandidateProfileRequest,
    CandidateProfileResponse,
} from "../../../../types/authTypes";

import styles from "./EditCandidateModal.module.css";

interface EditCandidateModalProps {
    profile: CandidateProfileResponse | null;
    onClose: () => void;
    onSaved: (profile: CandidateProfileResponse) => void;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const AVATAR_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const CV_EXTENSIONS = [".pdf"];

function EditCandidateModal({ profile, onClose, onSaved }: EditCandidateModalProps) {
    const [form, setForm] = useState({
        name: profile?.name ?? getSessionAccountName() ?? "",
        phoneNumber: profile?.phoneNumber ?? getSessionPhoneNumber() ?? "",
        bio: profile?.bio ?? "",
        jobStatus: profile?.jobStatus ?? "",
    });
    const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [pendingCvFile, setPendingCvFile] = useState<File | null>(null);
    const [removeCv, setRemoveCv] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const createdProfileRef = useRef<CandidateProfileResponse | null>(null);

    const pendingAvatarPreviewUrl = useMemo(
        () => (pendingAvatarFile ? URL.createObjectURL(pendingAvatarFile) : ""),
        [pendingAvatarFile]
    );

    useEffect(() => {
        return () => {
            if (pendingAvatarPreviewUrl) {
                URL.revokeObjectURL(pendingAvatarPreviewUrl);
            }
        };
    }, [pendingAvatarPreviewUrl]);

    const savedAvatarUrl = profile?.avatarUrl?.trim() || getSessionAvatarUrl() || "";
    const effectiveAvatarSrc = pendingAvatarPreviewUrl
        ? pendingAvatarPreviewUrl
        : removeAvatar
          ? undefined
          : savedAvatarUrl || undefined;
    const hasExistingProfileAvatar = Boolean(profile?.avatarUrl?.trim()) && !removeAvatar;
    const hasExistingProfileCv = Boolean(profile?.cvUrl?.trim()) && !removeCv;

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
        };

        if (!data.name) {
            setError("Vui lòng nhập họ và tên.");
            return;
        }

        setSaving(true);
        setError("");
        try {
            const activeProfile = profile ?? createdProfileRef.current;
            let saved = activeProfile
                ? await updateCandidateProfile(data)
                : await createCandidateProfile(data);
            createdProfileRef.current = saved;

            if (pendingCvFile) {
                await uploadCandidateCv(pendingCvFile);
            } else if (removeCv && saved.cvUrl?.trim()) {
                await deleteCandidateCv();
            }

            if (pendingAvatarFile) {
                await uploadCandidateAvatar(pendingAvatarFile);
            } else if (removeAvatar && saved.avatarUrl?.trim()) {
                await deleteCandidateAvatar();
            }

            if (pendingCvFile || removeCv || pendingAvatarFile || removeAvatar) {
                saved = await getCandidateProfile();
            }

            onSaved(saved);
        } catch (cause) {
            const message = isAxiosError(cause) && cause.response?.data?.message;
            setError(
                typeof message === "string" && message.trim()
                    ? message
                    : "Không thể lưu hồ sơ. Vui lòng thử lại."
            );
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
                <div className={styles.fullWidth}>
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
                </div>

                <div className={`${styles.fullWidth} ${styles.uploadSection}`}>
                    <div className={styles.uploadHeader}>
                        <span className={styles.uploadLabel}>Ảnh đại diện</span>
                        <span className={styles.uploadHint}>JPG, PNG, WEBP tối đa 5MB</span>
                    </div>
                    <div className={styles.uploadRow}>
                        <Avatar
                            src={effectiveAvatarSrc}
                            name={form.name.trim() || "Ứng viên"}
                            size="lg"
                        />
                        <div className={styles.uploadMeta}>
                            <span className={styles.uploadStatus}>
                                {pendingAvatarFile
                                    ? `Ảnh đã chọn: ${pendingAvatarFile.name}`
                                    : hasExistingProfileAvatar
                                      ? "Đang sử dụng ảnh đại diện hiện tại"
                                      : removeAvatar
                                        ? "Ảnh đại diện sẽ được gỡ khi lưu"
                                        : savedAvatarUrl
                                          ? "Đang hiển thị ảnh từ tài khoản liên kết"
                                          : "Chưa tải ảnh đại diện"}
                            </span>
                        </div>
                        <FileUpload
                            label={pendingAvatarFile || hasExistingProfileAvatar ? "Đổi ảnh đại diện" : "Tải ảnh lên"}
                            extensions={AVATAR_EXTENSIONS}
                            maxSizeBytes={MAX_UPLOAD_BYTES}
                            disabled={saving}
                            onSelect={(file) => {
                                setPendingAvatarFile(file);
                                setRemoveAvatar(false);
                                setError("");
                            }}
                        />
                        {pendingAvatarFile ? (
                            <Button
                                type="button"
                                variant="outline"
                                disabled={saving}
                                onClick={() => setPendingAvatarFile(null)}
                            >
                                Bỏ chọn
                            </Button>
                        ) : (
                            hasExistingProfileAvatar && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={saving}
                                    onClick={() => setRemoveAvatar(true)}
                                >
                                    Xóa ảnh
                                </Button>
                            )
                        )}
                    </div>
                </div>

                <div className={`${styles.fullWidth} ${styles.uploadSection}`}>
                    <div className={styles.uploadHeader}>
                        <span className={styles.uploadLabel}>CV đính kèm</span>
                        <span className={styles.uploadHint}>Định dạng PDF tối đa 5MB</span>
                    </div>
                    <div className={styles.uploadRow}>
                        <div className={styles.uploadMeta}>
                            <span className={styles.uploadStatus}>
                                {pendingCvFile
                                    ? `Tệp CV đã chọn: ${pendingCvFile.name}`
                                    : hasExistingProfileCv
                                      ? "Đã có tệp CV PDF trong hồ sơ"
                                      : removeCv
                                        ? "CV hiện tại sẽ được xóa khi lưu"
                                        : "Chưa tải lên tệp CV"}
                            </span>
                        </div>
                        <FileUpload
                            label={pendingCvFile || hasExistingProfileCv ? "Thay tệp CV" : "Tải CV PDF lên"}
                            extensions={CV_EXTENSIONS}
                            maxSizeBytes={MAX_UPLOAD_BYTES}
                            disabled={saving}
                            onSelect={(file) => {
                                setPendingCvFile(file);
                                setRemoveCv(false);
                                setError("");
                            }}
                        />
                        {pendingCvFile ? (
                            <Button
                                type="button"
                                variant="outline"
                                disabled={saving}
                                onClick={() => setPendingCvFile(null)}
                            >
                                Bỏ chọn
                            </Button>
                        ) : (
                            hasExistingProfileCv && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={saving}
                                    onClick={() => setRemoveCv(true)}
                                >
                                    Xóa CV
                                </Button>
                            )
                        )}
                    </div>
                </div>
            </form>
        </Modal>
    );
}

export default EditCandidateModal;
