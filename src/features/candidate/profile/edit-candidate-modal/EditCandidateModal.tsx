import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { FileText } from "lucide-react";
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

import CvDocumentPreview from "../uploaded-cv-preview/CvDocumentPreview";
import styles from "./EditCandidateModal.module.css";

interface EditCandidateModalProps {
    profile: CandidateProfileResponse | null;
    previewingCv: boolean;
    onCvUploaded: (file: File) => void;
    onClose: () => void;
    onSaved: (profile: CandidateProfileResponse) => void;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const AVATAR_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const CV_EXTENSIONS = [".pdf"];

function EditCandidateModal({ profile, previewingCv, onCvUploaded, onClose, onSaved }: EditCandidateModalProps) {
    const [form, setForm] = useState({
        name: profile?.name ?? getSessionAccountName() ?? "",
        phoneNumber: profile?.phoneNumber ?? getSessionPhoneNumber() ?? "",
        bio: profile?.bio ?? "",
        jobStatus: profile?.jobStatus ?? "",
    });
    const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [cvSelection, setCvSelection] = useState<{ file: File; id: number } | null>(null);
    const pendingCvFile = cvSelection?.file;
    const previewRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (cvSelection && window.matchMedia("(max-width: 700px)").matches) {
            previewRef.current?.scrollIntoView({ block: "start" });
        }
    }, [cvSelection]);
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
                onCvUploaded(pendingCvFile);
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
            isOpen={!previewingCv}
            className={cvSelection ? `${styles.dialog} ${styles.withPreview}` : styles.dialog}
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
                        className={styles.error}
                        role="alert"
                    >
                        {error}
                    </p>
                )}
                <div className={styles.formControls}>
                    <div className={styles.fields}>
                        <Input
                            label="Họ và tên *"
                            autoComplete="name"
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
                                rows={3}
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
                    </div>
                    <div className={styles.attachments}>
                        <section className={styles.attachment} aria-label="Ảnh đại diện">
                            <div className={styles.attachmentHead}>
                                <Avatar
                                    key={effectiveAvatarSrc}
                                    src={effectiveAvatarSrc}
                                    name={form.name.trim() || "Ứng viên"}
                                    size="lg"
                                />
                                <div>
                                    <h3>Ảnh đại diện</h3>
                                    <p className={styles.status} aria-live="polite">{pendingAvatarFile?.name || (removeAvatar
                                        ? "Sẽ gỡ ảnh khi lưu"
                                        : hasExistingProfileAvatar ? "Đã có ảnh đại diện"
                                        : savedAvatarUrl ? "Ảnh từ tài khoản liên kết" : "Chưa có ảnh")}</p>
                                </div>
                            </div>
                            <p className={styles.hint}>JPG, PNG, WEBP, GIF · Tối đa 5 MB</p>
                            <div className={styles.fileActions}>
                                <FileUpload
                                    label={pendingAvatarFile || hasExistingProfileAvatar ? "Đổi ảnh" : "Tải ảnh"}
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
                        </section>
                        <section className={styles.attachment} aria-label="CV đính kèm">
                            <div className={styles.attachmentHead}>
                                <span className={styles.documentIcon} aria-hidden="true"><FileText size={24} /></span>
                                <div>
                                    <h3>CV đính kèm</h3>
                                    <p className={styles.status} aria-live="polite">{pendingCvFile?.name || (removeCv
                                        ? "Sẽ gỡ CV khi lưu"
                                        : hasExistingProfileCv ? "Đã có CV trong hồ sơ" : "Chưa có CV")}</p>
                                </div>
                            </div>
                            <p className={styles.hint}>PDF · Tối đa 5 MB</p>
                            <div className={styles.fileActions}>
                                <FileUpload
                                    label={pendingCvFile || hasExistingProfileCv ? "Thay tệp CV" : "Tải CV lên"}
                                    extensions={CV_EXTENSIONS}
                                    maxSizeBytes={MAX_UPLOAD_BYTES}
                                    disabled={saving}
                                    onSelect={(file) => {
                                        setCvSelection((previous) => ({ file, id: (previous?.id ?? 0) + 1 }));
                                        setRemoveCv(false);
                                        setError("");
                                    }}
                                />
                                {pendingCvFile ? (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={saving}
                                        onClick={() => setCvSelection(null)}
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
                        </section>
                    </div>
                </div>
                {cvSelection && (
                    <section className={styles.previewPanel} ref={previewRef} aria-label="Xem trước CV đã chọn">
                        <h3>Xem trước CV</h3>
                        <CvDocumentPreview key={cvSelection.id} file={cvSelection.file} />
                    </section>
                )}
            </form>
        </Modal>
    );
}

export default EditCandidateModal;
