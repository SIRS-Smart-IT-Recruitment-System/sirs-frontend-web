import { useState } from "react";
import { isAxiosError } from "axios";
import { FileText } from "lucide-react";

import { Button, FileUpload, Modal } from "../../../../components/common";
import { deleteCandidateCv, getCandidateCvPreview, uploadCandidateCv } from "../../../../services/candidateProfileService";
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
            const url = await getCandidateCvPreview().catch((cause: unknown) => {
                if (isAxiosError(cause) && cause.response?.status === 404 && /^https?:\/\//i.test(cvUrl)) {
                    return cvUrl;
                }
                throw cause;
            });
            if (!tab) window.location.assign(url);
            else if (!tab.closed) tab.location.replace(url);
        } catch {
            tab?.close();
            setError("Không mở được CV. Vui lòng thử lại.");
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
            setNotice(message);
            try {
                await onChanged();
            } catch {
                setError("Hãy tải lại hồ sơ để xem thông tin CV mới.");
            }
        } catch {
            setError("Không cập nhật được CV. Vui lòng thử lại.");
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
                    onSelect={(file) => void changeCv(() => uploadCandidateCv(file), "Đã tải CV lên.")}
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
    </>;
}

export default CVStorage;
