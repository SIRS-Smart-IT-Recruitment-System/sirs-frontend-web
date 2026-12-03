import type { ReactNode } from "react";
import { Eye } from "lucide-react";
import styles from "./JobsPreviewLayout.module.css";

interface JobsPreviewLayoutProps {
    children: ReactNode;
    className?: string;
    showPreviewNotice?: boolean;
}

function JobsPreviewLayout({
    children,
    className = "",
    showPreviewNotice = true,
}: JobsPreviewLayoutProps) {
    return (
        <div className={styles.page + (className ? " " + className : "")}>
            {showPreviewNotice && (
                <div
                    className={styles.previewNotice}
                    role="note"
                >
                    <span className={styles.previewNoticeIcon}>
                        <Eye size={16} />
                    </span>
                    <span>
                        <strong>Chế độ xem trước</strong>
                        {" · Nội dung minh họa, chưa kết nối Jobs API và không được "}
                        lưu lên máy chủ.
                    </span>
                </div>
            )}
            {children}
        </div>
    );
}

export default JobsPreviewLayout;
