import { useState } from "react";
import { ChevronDown, ClipboardCheck, Mic } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../../../../components/common/button/Button";
import { ROUTES } from "../../../../routers/routePaths";
import styles from "./InterviewPreparation.module.css";

const preparationTips = [
    {
        title: "Trình bày một ví dụ cụ thể",
        description: "Nêu rõ bài toán, quyết định kỹ thuật của bạn và kết quả đo được.",
    },
    {
        title: "Chuẩn bị phần chia sẻ màn hình",
        description: "Mở sẵn tài liệu, IDE và repo cần trình bày trước giờ phỏng vấn.",
    },
    {
        title: "Đọc lại mô tả công việc",
        description:
            "Chọn hai kinh nghiệm liên quan và chuẩn bị câu hỏi cho nhóm tuyển dụng.",
    },
];

function InterviewPreparation() {
    return (
        <details className={styles.preparation}>
            <summary>
                <ClipboardCheck size={19} aria-hidden="true" />
                Chuẩn bị phỏng vấn
                <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className={styles.content}>
                <section>
                    <h2>Mẹo chuẩn bị</h2>
                    <ul className={styles.tips}>
                        {preparationTips.map(({ title, description }) => (
                            <li key={title}>
                                <strong>{title}</strong>
                                <p>{description}</p>
                            </li>
                        ))}
                    </ul>
                    <Link to={ROUTES.CANDIDATE.GIT_VERIFICATION}>Mở đánh giá Git</Link>
                </section>
                <DeviceCheck />
            </div>
        </details>
    );
}

function DeviceCheck() {
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function checkDevices() {
        setLoading(true);
        try {
            const devices = await navigator.mediaDevices?.enumerateDevices();
            if (!devices) {
                setMessage("Trình duyệt chưa hỗ trợ liệt kê thiết bị ở trang này.");
                return;
            }
            const hasMicrophone = devices.some(({ kind }) => kind === "audioinput");
            const hasCamera = devices.some(({ kind }) => kind === "videoinput");
            setMessage(
                "Micro: " +
                    (hasMicrophone ? "đã phát hiện" : "chưa phát hiện") +
                    " · Camera: " +
                    (hasCamera ? "đã phát hiện" : "chưa phát hiện")
            );
        } catch {
            setMessage("Không thể kiểm tra danh sách thiết bị trên trình duyệt.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section>
            <h2>Kiểm tra thiết bị</h2>
            <p>Kiểm tra trình duyệt có nhận micro và camera hay chưa.</p>
            <Button
                type="button"
                variant="outline"
                className={styles.deviceCheck}
                onClick={() => void checkDevices()}
                disabled={loading}
            >
                <Mic size={17} aria-hidden="true" /> {loading ? "Đang kiểm tra…" : "Kiểm tra micro và camera"}
            </Button>
            {message && (
                <p
                    role="status"
                    className={styles.deviceMessage}
                >
                    {message}
                </p>
            )}
        </section>
    );
}

export default InterviewPreparation;
