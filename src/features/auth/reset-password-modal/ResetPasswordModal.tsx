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
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="ĐẶT LẠI MẬT KHẨU"
            footer={
                <>
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={onBack}
                    >
                        Quay lại
                    </button>

                    <Button
                        type="button"
                        variant="primary"
                        disabled
                    >
                        Xác nhận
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
                />
            </div>
        </Modal>
    );
};

export default ResetPasswordModal;
