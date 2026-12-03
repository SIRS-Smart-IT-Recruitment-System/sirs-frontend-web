import { useState } from "react";
import {
    ClipboardCheck,
    Lightbulb,
    Mic,
    ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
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
        <aside
            className={styles.aside}
            aria-label="Chuẩn bị phỏng vấn"
        >
            <DeviceCheck />
            <section className={styles.sideCard}>
                <div className={styles.sideHeading}>
                    <span>
                        <Lightbulb size={19} />
                    </span>
                    <h2>Mẹo chuẩn bị phỏng vấn</h2>
                </div>
                <ol className={styles.tips}>
                    {preparationTips.map(({ title, description }) => (
                        <li key={title}>
                            <strong>{title}</strong>
                            <p>{description}</p>
                        </li>
                    ))}
                </ol>
            </section>
            <section className={styles.sideCard}>
                <div className={styles.sideHeading}>
                    <span>
                        <ShieldCheck size={19} />
                    </span>
                    <h2>Hồ sơ kỹ thuật</h2>
                </div>
                <p>Kiểm tra CV và repo GitHub bạn dự định trao đổi với nhà tuyển dụng.</p>
                <Link to={ROUTES.CANDIDATE.GIT_VERIFICATION}>Mở đánh giá Git</Link>
            </section>
        </aside>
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
        <section className={styles.sideCard}>
            <div className={styles.sideHeading}>
                <span>
                    <ClipboardCheck size={19} />
                </span>
                <h2>Kiểm tra trước phỏng vấn</h2>
            </div>
            <p>Kiểm tra trình duyệt có nhận micro và camera hay chưa.</p>
            <button
                type="button"
                className={styles.deviceCheck}
                onClick={() => void checkDevices()}
                disabled={loading}
            >
                <Mic size={17} /> {loading ? "Đang kiểm tra…" : "Kiểm tra micro & camera"}
            </button>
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
