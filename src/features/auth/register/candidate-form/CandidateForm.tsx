import { useEffect, useMemo, useState } from "react";
import { JOB_STATUS_OPTIONS } from "../../../../constants/candidateJobStatus";

import styles from "./CandidateForm.module.css";

import Button from "../../../../components/common/button/Button.tsx";
import Input from "../../../../components/common/input/Input.tsx";
import { Avatar, Dropdown, FileUpload } from "../../../../components/common";

import type {
    CandidateProfileAttachments,
    CandidateProfileRequest,
    CandidateJobStatus,
} from "../../../../types/authTypes";

interface CandidateFormProps {
    onBack?: () => void;
    onSubmit: (
        data: CandidateProfileRequest,
        files: CandidateProfileAttachments
    ) => Promise<void>;
    initialPhone?: string;
    lockPhone?: boolean;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const AVATAR_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const CV_EXTENSIONS = [".pdf"];

function normalizeLocalPhone(rawPhone?: string): string {
    const trimmed = rawPhone?.trim() ?? "";
    if (!trimmed) return "";
    if (trimmed.startsWith("+84")) {
        return `0${trimmed.slice(3)}`;
    }
    if (trimmed.startsWith("84") && /^84\d{9,10}$/.test(trimmed)) {
        return `0${trimmed.slice(2)}`;
    }
    return trimmed;
}

const CandidateForm = ({
    onSubmit,
    initialPhone,
    lockPhone = false,
}: CandidateFormProps) => {
    const [isLoading, setIsLoading] = useState(false);

    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState(() => normalizeLocalPhone(initialPhone));
    const [bio, setBio] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [cvFile, setCvFile] = useState<File | null>(null);

    const [workStatus, setWorkStatus] =
        useState<CandidateJobStatus>("OPEN_FOR_WORK");

    const [errors, setErrors] = useState({
        fullName: "",
        phone: "",
        workStatus: "",
    });

    const avatarPreviewUrl = useMemo(
        () => (avatarFile ? URL.createObjectURL(avatarFile) : ""),
        [avatarFile]
    );

    useEffect(() => {
        return () => {
            if (avatarPreviewUrl) {
                URL.revokeObjectURL(avatarPreviewUrl);
            }
        };
    }, [avatarPreviewUrl]);

    const handleCompleteRegister = async () => {
        if (isLoading) return;

        const newErrors = {
            fullName: "",
            phone: "",
            workStatus: "",
        };

        if (!fullName.trim()) {
            newErrors.fullName = "Vui lòng nhập họ và tên";
        }

        if (!phone.trim()) {
            newErrors.phone = "Vui lòng nhập số điện thoại";
        } else if (!lockPhone && !/^0\d{9}$/.test(phone.trim())) {
            newErrors.phone =
                "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0";
        }

        if (!workStatus) {
            newErrors.workStatus =
                "Vui lòng chọn trạng thái công việc";
        }

        setErrors(newErrors);

        if (
            newErrors.fullName ||
            newErrors.phone ||
            newErrors.workStatus
        ) {
            return;
        }

        try {
            setIsLoading(true);

            const candidateData: CandidateProfileRequest = {
                name: fullName.trim(),
                phoneNumber: phone.trim(),
                bio: bio.trim(),
                jobStatus: workStatus,
            };

            await onSubmit(candidateData, {
                avatar: avatarFile ?? undefined,
                cv: cvFile ?? undefined,
            });
        } catch (error) {
            console.error(
                "Lỗi hoàn tất đăng ký ứng viên:",
                error
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.candidateForm}>
            <div className={styles.heading}>
                <h2>ĐĂNG KÝ HỒ SƠ CÁ NHÂN</h2>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleCompleteRegister();
                }}
            >
                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Họ và tên"
                        placeholder="Nhập họ tên đầy đủ"
                        value={fullName}
                        onChange={(e) => {
                            setFullName(e.target.value);

                            setErrors((prev) => ({
                                ...prev,
                                fullName: "",
                            }));
                        }}
                        error={errors.fullName}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Số điện thoại"
                        placeholder="Nhập số điện thoại"
                        value={phone}
                        disabled={lockPhone}
                        readOnly={lockPhone}
                        onChange={(e) => {
                            if (lockPhone) return;
                            setPhone(e.target.value);

                            setErrors((prev) => ({
                                ...prev,
                                phone: "",
                            }));
                        }}
                        error={errors.phone}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Tiểu sử"
                        placeholder="Nhập tiểu sử của bạn"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Dropdown
                        label="Trạng thái công việc"
                        name="jobStatus"
                        value={workStatus}
                        placeholder="Vui lòng chọn"
                        onValueChange={(value) => {
                            setWorkStatus(
                                value as CandidateJobStatus
                            );

                            setErrors((prev) => ({
                                ...prev,
                                workStatus: "",
                            }));
                        }}
                        options={JOB_STATUS_OPTIONS}
                        error={errors.workStatus}
                    />
                </div>

                <div className={`${styles.formGroup} ${styles.uploadBox}`}>
                    <div className={styles.uploadHeader}>
                        <span className={styles.uploadLabel}>Ảnh đại diện (tùy chọn)</span>
                        <span className={styles.uploadHint}>JPG, PNG, WEBP tối đa 5MB</span>
                    </div>
                    <div className={styles.uploadRow}>
                        <Avatar
                            src={avatarPreviewUrl || undefined}
                            name={fullName.trim() || "Ứng viên"}
                            size="md"
                        />
                        <span className={styles.fileName}>
                            {avatarFile ? avatarFile.name : "Chưa chọn ảnh"}
                        </span>
                        <FileUpload
                            label={avatarFile ? "Đổi ảnh" : "Chọn ảnh"}
                            extensions={AVATAR_EXTENSIONS}
                            maxSizeBytes={MAX_UPLOAD_BYTES}
                            disabled={isLoading}
                            onSelect={setAvatarFile}
                        />
                        {avatarFile && (
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isLoading}
                                onClick={() => setAvatarFile(null)}
                            >
                                Bỏ
                            </Button>
                        )}
                    </div>
                </div>

                <div className={`${styles.formGroup} ${styles.uploadBox}`}>
                    <div className={styles.uploadHeader}>
                        <span className={styles.uploadLabel}>CV PDF (tùy chọn)</span>
                        <span className={styles.uploadHint}>PDF tối đa 5MB</span>
                    </div>
                    <div className={styles.uploadRow}>
                        <span className={styles.fileName}>
                            {cvFile ? cvFile.name : "Chưa chọn tệp CV"}
                        </span>
                        <FileUpload
                            label={cvFile ? "Đổi CV" : "Chọn CV PDF"}
                            extensions={CV_EXTENSIONS}
                            maxSizeBytes={MAX_UPLOAD_BYTES}
                            disabled={isLoading}
                            onSelect={setCvFile}
                        />
                        {cvFile && (
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isLoading}
                                onClick={() => setCvFile(null)}
                            >
                                Bỏ
                            </Button>
                        )}
                    </div>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    className={styles.submitButton}
                    disabled={isLoading}
                >
                    {isLoading
                        ? "Đang đăng ký..."
                        : "Hoàn tất đăng ký"}
                </Button>
            </form>
        </div>
    );
};

export default CandidateForm;
