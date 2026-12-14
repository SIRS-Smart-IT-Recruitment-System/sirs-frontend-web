import { useState } from "react";
import { isAxiosError } from "axios";
import { FileText } from "lucide-react";

import { Button, FileUpload, Modal } from "../../../../components/common";
import { deleteCandidateCv, getCandidateCvPreview, uploadCandidateCv } from "../../../../services/candidateProfileService";
import { apiErrorMessage } from "../../../../services/api";
import UploadedCvPreview from "../uploaded-cv-preview/UploadedCvPreview";
import styles from "./CVStorage.module.css";

interface CVStorageProps {
    cvUrl?: string;
    className: string;
    onChanged: () => Promise<void>;
}

function CVStorage({ cvUrl, className, onChanged }: CVStorageProps) {
    const [open, setOpen] = useState(false);
    const [uploadedCv, setUploadedCv] = useState<File | null>(null);
    const [busy, setBusy] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    async function preview() {
        if (busy || !cvUrl) return;
        // Open during the click so browsers can accept the tab before the API responds.
        const tab = window.open("about:blank", "_blank");
        if (tab) {
            tab.opener = null;
            tab.document.title = "CV của tôi";
            tab.document.body.textContent = "Đang mở CV…";
        }
        setBusy(true);
        setError("");
        try {
            const url = await getCandidateCvPreview(cvUrl);
            if (!tab) window.location.assign(url);
            else if (!tab.closed) tab.location.replace(url);
        } catch (cause) {
            tab?.close();
            setError(previewErrorMessage(cause));
        } finally {
            setBusy(false);
        }
    }

    async function changeCv(action: () => Promise<void>, message: string, file?: File) {
        if (busy) return;
        setBusy(true);
        setConfirmDelete(false);
        setError("");
        setNotice("");
        try {
            await action();
            setNotice(message);
            if (file) {
                setOpen(false);
                setUploadedCv(file);
            }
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
        setNotice("");
        setError("");
    }

    return <>
        <Button type="button" variant="outline" className={className} disabled={busy}
            onClick={() => cvUrl ? void preview() : setOpen(true)}>
            <FileText size={16} /> {cvUrl ? "Xem CV" : "Thêm CV"}
        </Button>
        {!open && error && <p role="alert">{error}</p>}
        <Modal isOpen={open} onClose={close} title="CV của tôi">
            <div className={styles.card}>
                <FileUpload
                    label={cvUrl ? "Thay CV PDF" : "Tải CV PDF lên"}
                    extensions={[".pdf"]}
                    disabled={busy}
                    onSelect={(file) => void changeCv(() => uploadCandidateCv(file), "Đã tải CV lên.", file)}
                />
                {cvUrl && <Button type="button" variant="outline" disabled={busy} onClick={preview}>Xem CV</Button>}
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
        {uploadedCv && <UploadedCvPreview file={uploadedCv} onClose={() => setUploadedCv(null)} />}
    </>;
}

export default CVStorage;

function previewErrorMessage(cause: unknown): string {
    if (!isAxiosError(cause)) return "Không mở được liên kết CV. Hãy kiểm tra lại tệp trong hồ sơ.";
    if (!cause.response) return "Không kết nối được dịch vụ xem CV. Hãy kiểm tra kết nối rồi thử lại.";
    const { status, data } = cause.response;
    if (status === 401) return apiErrorMessage(cause, "Chưa xác minh được quyền xem CV. Vui lòng thử lại.");
    if (status === 403) return "Tài khoản hiện tại không có quyền xem CV này.";
    if (data?.error === "STORAGE_ERROR") return "Dịch vụ lưu trữ chưa mở được tệp CV (HTTP " + status + ").";
    if (status === 400 && data?.error === "BUSINESS_ERROR" && typeof data.message === "string") {
        return apiErrorMessage(cause, "Không lấy được liên kết xem CV.");
    }
    return `Dịch vụ xem CV trả về lỗi HTTP ${status}. Vui lòng thử lại sau.`;
}
