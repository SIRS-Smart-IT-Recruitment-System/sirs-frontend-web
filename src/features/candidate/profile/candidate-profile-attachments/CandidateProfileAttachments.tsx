import { Button, FileUpload } from "../../../../components/common";
import type { CandidateProfileAttachments as Attachments } from "../../../../types/authTypes";
import styles from "./CandidateProfileAttachments.module.css";

interface CandidateProfileAttachmentsProps {
    files: Attachments;
    onChange: (files: Attachments) => void;
    disabled: boolean;
    hasAvatar?: boolean;
    hasCv?: boolean;
}

function CandidateProfileAttachments({ files, onChange, disabled, hasAvatar, hasCv }: CandidateProfileAttachmentsProps) {
    return (
        <div className={styles.fields}>
            <div>
                <FileUpload
                    label={hasAvatar ? "Thay ảnh đại diện (JPG, PNG, WebP)" : "Chọn ảnh đại diện (JPG, PNG, WebP)"}
                    extensions={[".jpg", ".jpeg", ".png", ".webp"]}
                    disabled={disabled}
                    onSelect={(avatar) => onChange({ ...files, avatar })}
                />
                {files.avatar && <div className={styles.selected}>
                    <span>{files.avatar.name}</span>
                    <Button type="button" variant="outline" disabled={disabled} onClick={() => onChange({ ...files, avatar: undefined })}>
                        Bỏ chọn ảnh
                    </Button>
                </div>}
                {files.avatar && <small>Ảnh đại diện lưu trên trình duyệt này.</small>}
            </div>
            <div>
                <FileUpload
                    label={hasCv ? "Thay CV (PDF)" : "Chọn CV (PDF)"}
                    extensions={[".pdf"]}
                    disabled={disabled}
                    onSelect={(cv) => onChange({ ...files, cv })}
                />
                {files.cv && <div className={styles.selected}>
                    <span>{files.cv.name}</span>
                    <Button type="button" variant="outline" disabled={disabled} onClick={() => onChange({ ...files, cv: undefined })}>
                        Bỏ chọn CV
                    </Button>
                </div>}
            </div>
        </div>
    );
}

export default CandidateProfileAttachments;
