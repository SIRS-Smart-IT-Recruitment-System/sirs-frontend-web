import { useState } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { generatePath } from "react-router-dom";

import Button from "../../../../components/common/button/Button";
import { ROUTES } from "../../../../routers/routePaths";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./FacebookJobShare.module.css";

function FacebookJobShare({ job }: { job: JobPreview }) {
    const [copyStatus, setCopyStatus] = useState<"copied" | "manual">();
    const publicPath = generatePath(ROUTES.PUBLIC_JOB_DETAIL, { id: encodeURIComponent(job.id) });
    const publicUrl = new URL(publicPath, window.location.origin).href;
    const shareQuery = new URLSearchParams({ u: publicUrl });
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?${shareQuery}`;

    const position = [job.level, job.workType].filter(Boolean).join(" · ");
    const skills = job.technologies?.join(", ");
    const message = [
        job.company ? `${job.company} tuyển dụng — ${job.title}` : job.title,
        "",
        job.location ? `Địa điểm: ${job.location}` : null,
        position || null,
        job.salary ? `Mức lương: ${job.salary}` : null,
        skills ? `Kỹ năng: ${skills}` : null,
        "",
        `Xem chi tiết: ${publicUrl}`,
    ].filter((line) => line !== null).join("\n");

    async function copyPost() {
        try {
            await navigator.clipboard.writeText(message);
            setCopyStatus("copied");
        } catch {
            setCopyStatus("manual");
        }
    }

    return (
        <div className={styles.share} role="group" aria-label="Chia sẻ tin tuyển dụng">
            <div className={styles.actions}>
                <a className={`btn btn-outline ${styles.action}`} href={facebookUrl} target="_blank" rel="noopener noreferrer">
                    Chia sẻ lên Facebook <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <Button type="button" variant="outline" className={styles.action} onClick={() => void copyPost()}>
                    <Copy size={16} aria-hidden="true" /> Sao chép nội dung
                </Button>
            </div>
            <p className={styles.feedback} role="status">
                {copyStatus === "copied" && "Đã sao chép. Bạn có thể dán nội dung vào bài viết trên Trang Facebook."}
                {copyStatus === "manual" && "Bạn có thể chọn và sao chép nội dung bên dưới."}
            </p>
            {copyStatus === "manual" && (
                <textarea className={styles.message} aria-label="Nội dung bài đăng Facebook" value={message} readOnly rows={6}
                    onFocus={(event) => event.currentTarget.select()} />
            )}
        </div>
    );
}

export default FacebookJobShare;
