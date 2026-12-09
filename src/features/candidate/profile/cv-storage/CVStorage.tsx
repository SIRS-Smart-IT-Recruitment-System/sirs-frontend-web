import { useState } from "react";
import { isAxiosError } from "axios";
import { ExternalLink, FileText } from "lucide-react";

import { Button, FileUpload, Modal } from "../../../../components/common";
import { deleteCandidateCv, getCandidateCvPreview, uploadCandidateCv } from "../../../../services/candidateProfileService";
import { apiErrorMessage } from "../../../../services/api";
import styles from "./CVStorage.module.css";

interface CVStorageProps {
    cvUrl?: string;
    className: string;
    onChanged: () => Promise<void>;
}

function CVStorage({ cvUrl, className, onChanged }: CVStorageProps) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    async function preview() {
        setBusy(true);
        setError("");
        setPreviewUrl("");
        try {
            setPreviewUrl(await getCandidateCvPreview());
        } catch (cause) {
            if (isAxiosError(cause) && cause.response?.status === 404 && /^https?:\/\//i.test(cvUrl ?? "")) {
                setPreviewUrl(cvUrl ?? "");
            } else {
                setError(apiErrorMessage(cause, "Không lấy được liên kết xem CV."));
            }
        } finally {
            setBusy(false);
        }
    }

    async function changeCv(action: () => Promise<void>, message: string) {
        if (busy) return;
        setBusy(true);
        setConfirmDelete(false);
        setError("");
        setNotice("");
        try {
            await action();
            setPreviewUrl("");
            setNotice(message);
            try {
                await onChanged();
            } catch {
                setError("Hãy tải lại hồ sơ để xem thông tin CV mới.");
            }
        } catch (cause) {
            setError(apiErrorMessage(cause, "Không cập nhật được CV. Vui lòng thử lại."));
        } finally {
            setBusy(false);
        }
    }

    function close() {
        if (busy) return;
        setOpen(false);
        setConfirmDelete(false);
        setPreviewUrl("");
        setNotice("");
        setError("");
    }

    return <>
        <Button type="button" variant="outline" className={className} onClick={() => setOpen(true)}>
            <FileText size={16} /> {cvUrl ? "Xem CV" : "Thêm CV"}
        </Button>
        <Modal isOpen={open} onClose={close} title="CV của tôi">
            <div className={styles.card}>
                <FileUpload
                    label={cvUrl ? "Thay CV PDF" : "Tải CV PDF lên"}
                    extensions={[".pdf"]}
                    disabled={busy}
                    onSelect={(file) => void changeCv(() => uploadCandidateCv(file), "Đã tải CV lên.")}
                />
                {cvUrl && <Button type="button" variant="outline" disabled={busy} onClick={preview}>Lấy liên kết xem CV</Button>}
                {previewUrl && (
                    <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                        Mở CV <ExternalLink size={15} />
                    </a>
                )}
                {cvUrl && (confirmDelete ? <>
                    <p>Xóa CV đang lưu trong hồ sơ?</p>
                    <Button type="button" variant="danger" disabled={busy}
                        onClick={() => void changeCv(deleteCandidateCv, "Đã xóa CV.")}>Xác nhận xóa CV</Button>
                    <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)}>Hủy</Button>
                </> : <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmDelete(true)}>Xóa CV</Button>)}
                {busy && <p role="status">Đang xử lý CV…</p>}
                {notice && <p role="status">{notice}</p>}
                {error && <p role="alert">{error}</p>}
            </div>
        </Modal>
    </>;
}

export default CVStorage;
