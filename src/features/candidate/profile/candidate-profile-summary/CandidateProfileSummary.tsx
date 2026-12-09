import {
    CalendarDays,
    Mail,
    Pencil,
    Phone,
    Share2,
} from "lucide-react";

import { Avatar, Button, Spinner } from "../../../../components/common";
import { JOB_STATUS_OPTIONS } from "../../../../constants/candidateJobStatus";
import {
    getSessionAccountName,
    getSessionAvatarUrl,
    getSessionPhoneNumber,
} from "../../../../services/authService";
import type { CandidateProfileResponse } from "../../../../types/authTypes";
import CVStorage from "../cv-storage/CVStorage";

import styles from "./CandidateProfileSummary.module.css";

interface CandidateProfileSummaryProps {
    profile: CandidateProfileResponse | null;
    avatarUrl?: string;
    email?: string;
    loading: boolean;
    canEdit: boolean;
    onCvChanged: () => Promise<void>;
    onEdit: () => void;
    onShare: () => void;
}

function CandidateProfileSummary({
    profile,
    avatarUrl,
    email,
    loading,
    canEdit,
    onCvChanged,
    onEdit,
    onShare,
}: CandidateProfileSummaryProps) {
    const sessionPhone = getSessionPhoneNumber();
    const displayPhone = profile?.phoneNumber?.trim() || sessionPhone;
    const name =
        profile?.name?.trim() ||
        getSessionAccountName() ||
        email ||
        sessionPhone ||
        "Chưa cập nhật tên";
    const avatarSrc = avatarUrl || profile?.avatarUrl?.trim() || getSessionAvatarUrl();
    const status = JOB_STATUS_OPTIONS.find((option) => option.value === profile?.jobStatus);
    const updatedAt = profile?.updatedAt ? new Date(profile.updatedAt) : null;

    return (
        <header className={styles.hero}>
            <div
                className={styles.cover}
                aria-hidden="true"
            />
            <div className={styles.identity}>
                <Avatar
                    key={avatarSrc}
                    className={styles.avatar}
                    src={avatarSrc}
                    name={name}
                    size="xl"
                />
                <div className={styles.coverName}>
                    {loading ? (
                        <Spinner
                            size="sm"
                            label="Đang tải hồ sơ…"
                        />
                    ) : (
                        <>
                            <h1>{name}</h1>
                            {profile && (
                                <span className={styles.jobStatus}>
                                    <i aria-hidden="true" />{" "}
                                    {status?.label ?? "Chưa cập nhật trạng thái"}
                                </span>
                            )}
                        </>
                    )}
                </div>
                <div className={styles.identityDetails}>
                    {profile?.bio?.trim() && (
                        <p className={styles.identityDescription}>{profile.bio.trim()}</p>
                    )}
                    <div className={styles.meta}>
                        {email && (
                            <span className={styles.detail}>
                                <Mail size={15} /> {email}
                            </span>
                        )}
                        {displayPhone && (
                            <span className={styles.detail}>
                                <Phone size={15} /> {displayPhone}
                            </span>
                        )}
                        {updatedAt && Number.isFinite(updatedAt.getTime()) && (
                            <span className={styles.detail}>
                                <CalendarDays size={15} />
                                <time dateTime={profile?.updatedAt}>
                                    Cập nhật {updatedAt.toLocaleDateString("vi-VN")}
                                </time>
                            </span>
                        )}
                    </div>
                </div>
                {canEdit && (
                    <div
                        className={styles.profileActions}
                        id="cv"
                    >
                        <Button onClick={onEdit}>
                            <Pencil size={16} />
                            {profile ? "Chỉnh sửa hồ sơ" : "Tạo hồ sơ"}
                        </Button>
                        {profile && <CVStorage
                            cvUrl={profile.cvUrl?.trim()}
                            className={styles.secondaryAction}
                            onChanged={onCvChanged}
                        />}
                        {profile && (
                            <Button
                                variant="outline"
                                onClick={onShare}
                            >
                                <Share2 size={16} /> Chia sẻ
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}

export default CandidateProfileSummary;
