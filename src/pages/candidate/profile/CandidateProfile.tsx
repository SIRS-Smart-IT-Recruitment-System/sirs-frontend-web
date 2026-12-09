import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Button } from "../../../components/common";
import CandidateProfileContent from "../../../features/candidate/profile/candidate-profile-content/CandidateProfileContent";
import CandidateProfileDetails from "../../../features/candidate/profile/candidate-profile-details/CandidateProfileDetails";
import CandidateProfileSummary from "../../../features/candidate/profile/candidate-profile-summary/CandidateProfileSummary";
import EditCandidateModal from "../../../features/candidate/profile/edit-candidate-modal/EditCandidateModal";
import UploadedCvPreview from "../../../features/candidate/profile/uploaded-cv-preview/UploadedCvPreview";
import ProfileStatistics from "../../../features/candidate/profile/profile-statistics/ProfileStatistics";
import ProfileFeedback from "../../../components/shared/profile/profile-feedback/ProfileFeedback";
import type { CandidateAccount } from "../../../layouts/templates/main-layout/useCandidateAccount";
import type { CandidateProfileResponse } from "../../../types/authTypes";
import { getCandidateProfile } from "../../../services/candidateProfileService";
import styles from "./CandidateProfile.module.css";

function CandidateProfile() {
    const email = localStorage.getItem("accountEmail")?.trim();
    const { profile, avatarUrl, isLocalAvatar, loading, missing, error, retry, updateProfile } =
        useOutletContext<CandidateAccount>();
    const [shareError, setShareError] = useState("");
    const [success, setSuccess] = useState("");
    const [attachmentWarning, setAttachmentWarning] = useState("");
    const [uploadedCv, setUploadedCv] = useState<File | null>(null);
    const [editing, setEditing] = useState(false);
    function handleSaved(saved: CandidateProfileResponse, warning: string, cv?: File) {
        updateProfile(saved);
        setEditing(false);
        setSuccess("Đã lưu hồ sơ cá nhân.");
        setAttachmentWarning(warning);
        setUploadedCv(cv ?? null);
    }

    async function shareProfile() {
        setShareError("");
        try {
            await navigator.clipboard.writeText(window.location.href);
            setSuccess("Đã sao chép liên kết trang hồ sơ.");
        } catch {
            setShareError("Không thể sao chép liên kết hồ sơ trên trình duyệt này.");
        }
    }

    function openEditor() {
        setSuccess("");
        setAttachmentWarning("");
        setEditing(true);
    }

    const fields = [
        {
            label: "Họ tên",
            complete: Boolean(profile?.name?.trim()),
        },
        {
            label: "Giới thiệu bản thân",
            complete: Boolean(profile?.bio?.trim()),
        },
        {
            label: "Số điện thoại",
            complete: Boolean(profile?.phoneNumber?.trim()),
        },
        {
            label: "Hồ sơ CV (PDF)",
            complete: Boolean(profile?.cvUrl?.trim()),
        },
        {
            label: "Ảnh đại diện",
            complete: Boolean(avatarUrl),
        },
        {
            label: "Trạng thái tìm việc",
            complete: Boolean(profile?.jobStatus),
        },
    ];
    const completed = fields.filter((field) => field.complete).length;
    const completion = Math.round((completed / fields.length) * 100);

    return (
        <>
            <div className={styles.page}>
                <CandidateProfileSummary
                    profile={profile}
                    avatarUrl={avatarUrl}
                    email={email}
                    loading={loading}
                    canEdit={Boolean(profile || missing)}
                    onCvChanged={async () => updateProfile(await getCandidateProfile())}
                    onEdit={openEditor}
                    onShare={shareProfile}
                />

                {success && <ProfileFeedback variant="success">{success}</ProfileFeedback>}
                {isLocalAvatar && <p role="status">Ảnh đại diện được lưu trên trình duyệt này.</p>}
                {attachmentWarning && <ProfileFeedback variant="error">{attachmentWarning}</ProfileFeedback>}
                {shareError && (
                    <ProfileFeedback
                        variant="error"
                        as="p"
                    >
                        {shareError}
                    </ProfileFeedback>
                )}
                {missing && <p role="status">Tài khoản này chưa có hồ sơ ứng viên.</p>}
                {error && (
                    <ProfileFeedback variant="error">
                        <p>{error}</p>
                        <Button
                            variant="outline"
                            onClick={retry}
                        >
                            Thử lại
                        </Button>
                    </ProfileFeedback>
                )}

                {profile && (
                    <>
                        <ProfileStatistics
                            key={profile.candidateId}
                            candidateId={profile.candidateId}
                        />
                        <div className={styles.columns}>
                            <CandidateProfileContent candidateId={profile.candidateId} />
                            <CandidateProfileDetails
                                onEdit={openEditor}
                                fields={fields}
                                completion={completion}
                            />
                        </div>
                    </>
                )}
            </div>
            {editing && (
                <EditCandidateModal
                    profile={profile}
                    avatarUrl={avatarUrl}
                    onClose={() => setEditing(false)}
                    onSaved={handleSaved}
                />
            )}
            {uploadedCv && <UploadedCvPreview file={uploadedCv} onClose={() => setUploadedCv(null)} />}
        </>
    );
}

export default CandidateProfile;
