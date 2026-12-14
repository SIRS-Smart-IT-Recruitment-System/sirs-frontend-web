import api from "../../../services/api";
import Modal from "../../../components/common/modal/Modal.tsx";
import Button from "../../../components/common/button/Button.tsx";
import Input from "../../../components/common/input/Input.tsx";
import styles from "./ResetPasswordModal.module.css";

interface ResetPasswordModalProps {
    recovery?: { email: string; code: string };
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
}

const ResetPasswordModal = ({ isOpen, onClose, onBack, recovery }: ResetPasswordModalProps) => {
    const [password, setPassword] = useState("");
    const [notice, setNotice] = useState("");

    const [currentPassword, setCurrent] = useState("");
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    async function submit() {
        if (done) { leave(onClose); return; }
        if (password.length < 8 || password.length > 128) { setNotice("Mật khẩu cần từ 8 đến 128 ký tự."); return; }
        setBusy(true);
        try {
            if (recovery) await api.post("/api/v1/auth/password/reset", { ...recovery, password });
            else await api.post("/api/v1/auth/password/change", { currentPassword, password });
            setNotice("Mật khẩu đã được cập nhật.");
            setDone(true);
            setPassword("");
            setCurrent("");
        } catch { setNotice(recovery ? "Không đặt lại được mật khẩu. Hãy kiểm tra mã hoặc yêu cầu mã mới." : "Chưa đổi được mật khẩu. Kiểm tra lại mật khẩu hiện tại."); }
        finally { setBusy(false); }
    }

    function leave(action: () => void) {
        setPassword("");
        setNotice("");
        setCurrent("");
        setDone(false);
        action();
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={() => leave(onClose)}
            title="ĐẶT LẠI MẬT KHẨU"
            footer={
                <>
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={() => leave(onBack)}
                    >
                        Quay lại
                    </button>

                    <Button
                        type="button"
                        variant="primary"
                        loading={busy} onClick={submit}
                    >
                        {done ? "Đóng" : "Lưu mật khẩu"}
                    </Button>
                </>
            }
        >
            <p className={styles.subtitle}>
                Dùng mật khẩu mới từ 8 đến 128 ký tự.
            </p>

            {!done && <div className={styles.formGroup}>
                {!recovery && <Input type="password" label="Mật khẩu hiện tại" autoComplete="current-password"
                    value={currentPassword} onChange={e => setCurrent(e.target.value)} />}
                <Input
                    type="password"
                    label="Mật khẩu mới"
                    placeholder="Nhập mật khẩu mới"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
            </div>}
            {notice && <p role="status">{notice}</p>}
        </Modal>
    );
};

export default ResetPasswordModal;
import { useState } from "react";
