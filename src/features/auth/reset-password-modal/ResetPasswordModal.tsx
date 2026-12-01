import Modal from "../../../components/common/modal/Modal.tsx";
import Button from "../../../components/common/button/Button.tsx";
import Input from "../../../components/common/input/Input.tsx";
import styles from "./ResetPasswordModal.module.css";

interface ResetPasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
}

const ResetPasswordModal = ({ isOpen, onClose, onBack }: ResetPasswordModalProps) => {
    const [password, setPassword] = useState("");
    const [notice, setNotice] = useState("");

    function leave(action: () => void) {
        setPassword("");
        setNotice("");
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
                        onClick={() => setNotice(
                            password.length >= 8
                                ? "Đặt lại mật khẩu đang chờ kết nối dịch vụ."
                                : "Mật khẩu cần ít nhất 8 ký tự."
                        )}
                    >
                        Kiểm tra mật khẩu
                    </Button>
                </>
            }
        >
            <p className={styles.subtitle}>
                Biểu mẫu xem trước. Mật khẩu tài khoản chưa thể được thay đổi.
            </p>

            <div className={styles.formGroup}>
                <Input
                    type="password"
                    label="Mật khẩu mới"
                    placeholder="Nhập mật khẩu mới"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
            </div>
            {notice && <p role="status">{notice}</p>}
        </Modal>
    );
};

export default ResetPasswordModal;
import { useState } from "react";
