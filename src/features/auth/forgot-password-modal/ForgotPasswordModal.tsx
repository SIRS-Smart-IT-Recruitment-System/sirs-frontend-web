import Modal from "../../../components/common/modal/Modal.tsx";
import Button from "../../../components/common/button/Button.tsx";
import Input from "../../../components/common/input/Input.tsx";
import styles from "./ForgotPasswordModal.module.css";

interface ForgotPasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onContinue: () => void;
}

const ForgotPasswordModal = ({ isOpen, onClose, onContinue }: ForgotPasswordModalProps) => {
    const [email, setEmail] = useState("");
    const [notice, setNotice] = useState("");

    function checkEmail() {
        setNotice(
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                ? "Email hợp lệ. Gửi mã khôi phục đang chờ kết nối dịch vụ."
                : "Nhập địa chỉ email hợp lệ để tiếp tục."
        );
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
                        onClick={onContinue}
                    >
                        Xem bước đặt lại
                    </Button>
                </>
            }
        >
            <p className={styles.subtitle}>
                Bạn đang xem trước biểu mẫu khôi phục. Hệ thống chưa gửi mã.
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
                        onClick={checkEmail}
                    >
                        Kiểm tra email
                    </Button>
                </div>
            </div>
            {notice && <p role="status">{notice}</p>}

            <div className={styles.formGroup}>
                <Input
                    type="text"
                    label="Mã xác nhận"
                    placeholder="Nhập mã xác nhận"
                    maxLength={6}
                />
            </div>
        </Modal>
    );
};

export default ForgotPasswordModal;
import { useState } from "react";
