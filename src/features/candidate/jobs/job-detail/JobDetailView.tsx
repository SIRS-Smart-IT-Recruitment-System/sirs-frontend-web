/**
 * features/candidate/jobs/job-detail/JobDetailView.tsx
 * Giao diện (pure UI) cho trang Chi tiết việc làm:
 *   - Thông tin tổng quan tin tuyển dụng + công ty
 *   - Mô tả công việc, yêu cầu ứng viên, quyền lợi, kỹ năng
 */
import {
    ArrowLeft,
    BriefcaseBusiness,
    Building2,
    CalendarClock,
    CheckCircle2,
    DollarSign,
    Info,
    MapPin,
    Send,
    ShieldAlert,
} from "lucide-react";
import { Badge, Button, Spinner } from "../../../../components/common";
import { formatDateVi } from "../../../admin/adminFormatters";
import type { JobItem } from "../../../../types/jobTypes";
import styles from "./JobDetailView.module.css";

function getJobTypeLabel(jobType?: string): string {
    const map: Record<string, string> = {
        FULL_TIME: "Toàn thời gian",
        PART_TIME: "Bán thời gian",
        REMOTE: "Remote",
        INTERNSHIP: "Thực tập",
    };
    return jobType ? map[jobType.toUpperCase()] ?? jobType : "Toàn thời gian";
}

export interface JobDetailViewProps {
    job: JobItem | null;
    isLoading: boolean;
    isMockData: boolean;
    error: string;
    onBack: () => void;
    onApply?: (job: JobItem) => void;
}

export default function JobDetailView({
    job,
    isLoading,
    isMockData,
    error,
    onBack,
    onApply,
}: JobDetailViewProps) {
    if (isLoading) {
        return (
            <div className={styles.centerCard}>
                <Spinner size="lg" label="Đang tải chi tiết việc làm..." />
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className={styles.centerCard}>
                <ShieldAlert size={38} color="#EF4444" />
                <p className={styles.errorText}>{error || "Không tìm thấy thông tin việc làm."}</p>
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft size={15} />
                    Quay lại danh sách việc làm
                </Button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div>
                <button type="button" className={styles.backBtn} onClick={onBack}>
                    <ArrowLeft size={16} />
                    Quay lại tìm kiếm việc làm
                </button>
            </div>

            {isMockData && (
                <div className={styles.mockNotice} role="status">
                    <Info size={16} />
                    <span>
                        Đang hiển thị dữ liệu mô phỏng (chế độ dev) do API{" "}
                        <code>GET /api/v1/jobs/{job.jobId}</code> chưa phản hồi.
                    </span>
                </div>
            )}

            {/* Header Card */}
            <section className={styles.heroCard}>
                <div className={styles.heroTop}>
                    <div className={styles.heroLeft}>
                        <div className={styles.companyIcon}>
                            <Building2 size={26} />
                        </div>
                        <div>
                            <h1 className={styles.jobTitle}>{job.title}</h1>
                            <p className={styles.companyName}>{job.companyName}</p>
                        </div>
                    </div>

                    {onApply && (
                        <Button variant="primary" onClick={() => onApply(job)}>
                            <Send size={15} />
                            Ứng tuyển ngay
                        </Button>
                    )}
                </div>

                <div className={styles.highlights}>
                    <div className={styles.highlightItem}>
                        <DollarSign size={16} color="#1554A5" />
                        <div>
                            <span className={styles.highlightLabel}>Mức lương</span>
                            <strong className={styles.highlightValue}>{job.salaryRange}</strong>
                        </div>
                    </div>

                    <div className={styles.highlightItem}>
                        <MapPin size={16} color="#1554A5" />
                        <div>
                            <span className={styles.highlightLabel}>Địa điểm</span>
                            <strong className={styles.highlightValue}>{job.location}</strong>
                        </div>
                    </div>

                    <div className={styles.highlightItem}>
                        <BriefcaseBusiness size={16} color="#1554A5" />
                        <div>
                            <span className={styles.highlightLabel}>Hình thức</span>
                            <strong className={styles.highlightValue}>{getJobTypeLabel(job.jobType)}</strong>
                        </div>
                    </div>

                    <div className={styles.highlightItem}>
                        <CalendarClock size={16} color="#1554A5" />
                        <div>
                            <span className={styles.highlightLabel}>Hạn nộp hồ sơ</span>
                            <strong className={styles.highlightValue}>
                                {job.deadline ? formatDateVi(job.deadline) : "Không giới hạn"}
                            </strong>
                        </div>
                    </div>
                </div>
            </section>

            {/* Body Grid */}
            <div className={styles.contentGrid}>
                <div className={styles.mainCol}>
                    <section className={styles.sectionCard}>
                        <h2 className={styles.sectionTitle}>Mô tả công việc</h2>
                        <p className={styles.description}>{job.description}</p>
                    </section>

                    <section className={styles.sectionCard}>
                        <h2 className={styles.sectionTitle}>Yêu cầu ứng viên</h2>
                        {job.requirements.length === 0 ? (
                            <p className={styles.mutedText}>Chưa có yêu cầu chi tiết.</p>
                        ) : (
                            <ul className={styles.bulletList}>
                                {job.requirements.map((req) => (
                                    <li key={req}>{req}</li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {job.benefits && job.benefits.length > 0 && (
                        <section className={styles.sectionCard}>
                            <h2 className={styles.sectionTitle}>Quyền lợi</h2>
                            <ul className={styles.benefitList}>
                                {job.benefits.map((benefit) => (
                                    <li key={benefit}>
                                        <CheckCircle2 size={16} color="#059669" />
                                        <span>{benefit}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>

                <aside className={styles.sideCol}>
                    <section className={styles.sectionCard}>
                        <h2 className={styles.sectionTitle}>Thông tin chung</h2>
                        <div className={styles.infoList}>
                            <div className={styles.infoRow}>
                                <span>Lĩnh vực</span>
                                <strong>{job.category}</strong>
                            </div>
                            {job.experienceLevel && (
                                <div className={styles.infoRow}>
                                    <span>Cấp bậc</span>
                                    <Badge variant="info" size="sm">
                                        {job.experienceLevel}
                                    </Badge>
                                </div>
                            )}
                            <div className={styles.infoRow}>
                                <span>Ngày đăng</span>
                                <strong>{formatDateVi(job.createdAt)}</strong>
                            </div>
                        </div>
                    </section>

                    <section className={styles.sectionCard}>
                        <h2 className={styles.sectionTitle}>Kỹ năng yêu cầu</h2>
                        {job.skills.length === 0 ? (
                            <p className={styles.mutedText}>Không yêu cầu kỹ năng cụ thể.</p>
                        ) : (
                            <div className={styles.skillWrap}>
                                {job.skills.map((skill) => (
                                    <span key={skill} className={styles.skillPill}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        )}
                    </section>
                </aside>
            </div>
        </div>
    );
}
