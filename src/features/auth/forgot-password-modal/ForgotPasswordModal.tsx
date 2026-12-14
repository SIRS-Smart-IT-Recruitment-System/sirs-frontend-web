import { useState } from "react";
import api from "../../../services/api";
import Modal from "../../../components/common/modal/Modal.tsx";
import Button from "../../../components/common/button/Button.tsx";
import Input from "../../../components/common/input/Input.tsx";
import styles from "./ForgotPasswordModal.module.css";

interface ForgotPasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onContinue: (email: string, code: string) => void;
}

const ForgotPasswordModal = ({ isOpen, onClose, onContinue }: ForgotPasswordModalProps) => {
    const [email, setEmail] = useState("");
    const [notice, setNotice] = useState("");

    const [code, setCode] = useState("");
    const [busy, setBusy] = useState(false);
    async function send() {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setNotice("Nhập email hợp lệ."); return; }
        setBusy(true);
        try {
            await api.post("/api/v1/auth/password/recover", { email: email.trim() });
            setNotice("Nếu tài khoản hỗ trợ khôi phục, mã sẽ được gửi đến email này.");
        } catch { setNotice("Chưa gửi được mã. Vui lòng thử lại sau."); }
        finally { setBusy(false); }
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="QUÊN MẬT KHẨU?"
            footer={
                <>
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={onClose}
                    >
                        Quay lại đăng nhập
                    </button>

                    <Button
                        type="button"
                        variant="primary"
                        disabled={!email || !/^[0-9]{6,10}$/.test(code)} onClick={() => onContinue(email.trim(), code)}
                    >
                        Tiếp tục
                    </Button>
                </>
            }
        >
            <p className={styles.subtitle}>
                Nhập email đăng ký để nhận mã khôi phục mật khẩu.
            </p>

            <div className={styles.formGroup}>
                <div className={styles.emailInput}>
                    <Input
                        type="email"
                        label="Email"
                        placeholder="Nhập email của bạn"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />

                    <Button
                        type="button"
                        variant="secondary"
                        className={styles.sendCodeButton}
                        loading={busy} onClick={send}
                    >
                        Gửi mã
                    </Button>
                </div>
            </div>
            {notice && <p role="status">{notice}</p>}

            <div className={styles.formGroup}>
                <Input
                    type="text"
                    label="Mã xác nhận"
                    placeholder="Nhập mã xác nhận"
                    maxLength={10} value={code} onChange={e => setCode(e.target.value.trim())}
                />
            </div>
        </Modal>
    );
};

export default ForgotPasswordModal;
