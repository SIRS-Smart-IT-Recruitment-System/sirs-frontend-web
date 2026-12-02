/**
 * features/admin/jobs/AdminJobs.tsx
 * Chỉ chứa giao diện (pure UI) cho trang Kiểm duyệt Tin tuyển dụng:
 *   – AdminJobTable         : Bảng danh sách tin tuyển dụng
 *   – AdminJobDetailModal   : Modal chi tiết tin tuyển dụng
 *   – AdminModerateJobModal : Modal Ẩn / Gỡ bỏ tin tuyển dụng vi phạm
 *   – AdminJobsView         : Giao diện tổng thể nhận dữ liệu & callbacks từ Page
 */
import { Eye, EyeOff, Trash2, RotateCcw, BriefcaseBusiness, Info, Search } from "lucide-react";
import { Badge, Button, Input, Modal, Pagination, Select, Spinner, Textarea, Toast } from "../../../components/common";
import type { AdminJobItem, JobModerationStatus } from "../../../types/adminTypes";
import { formatDateVi } from "../adminFormatters";
import shared from "../adminShared.module.css";
import styles from "./AdminJobs.module.css";

export type JobFilterStatus = "ALL" | "REPORTED" | JobModerationStatus;

const STATUS_TABS: { label: string; value: JobFilterStatus }[] = [
    { label: "Tất cả",        value: "ALL"      },
    { label: "Bị báo cáo",    value: "REPORTED" },
    { label: "Đang hiển thị", value: "ACTIVE"   },
    { label: "Đã ẩn",         value: "HIDDEN"   },
    { label: "Đã gỡ bỏ",      value: "REMOVED"  },
];

function getJobBadge(status: JobModerationStatus) {
    const map: Record<JobModerationStatus, { label: string; variant: "success" | "warning" | "danger" }> = {
        ACTIVE:  { label: "Đang hiển thị", variant: "success" },
        HIDDEN:  { label: "Đã ẩn",         variant: "warning" },
        REMOVED: { label: "Đã gỡ bỏ",      variant: "danger"  },
    };
    return map[status];
}

/* ─────────────────────────── AdminJobTable ─────────────────────────── */
interface AdminJobTableProps {
    jobs: AdminJobItem[];
    isLoading: boolean;
    isSubmitting: boolean;
    onViewDetail: (job: AdminJobItem) => void;
    onOpenModerate: (job: AdminJobItem, nextStatus: "HIDDEN" | "REMOVED") => void;
    onRestoreJob: (job: AdminJobItem) => void;
}

export function AdminJobTable({
    jobs, isLoading, isSubmitting,
    onViewDetail, onOpenModerate, onRestoreJob,
}: AdminJobTableProps) {
    if (isLoading) {
        return (
            <div className={shared.loadingCenter}>
                <Spinner size="md" label="Đang tải danh sách tin tuyển dụng..." />
            </div>
        );
    }

    if (jobs.length === 0) {
        return (
            <div className={shared.emptyState}>
                <BriefcaseBusiness size={36} color="#94A3B8" />
                <p>Không có tin tuyển dụng nào phù hợp với bộ lọc.</p>
            </div>
        );
    }

    return (
        <div className={shared.tableScroll}>
            <table className={shared.table}>
                <thead>
                    <tr>
                        <th>Tin tuyển dụng</th>
                        <th>Doanh nghiệp</th>
                        <th>Mức lương / Địa điểm</th>
                        <th>Báo cáo</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {jobs.map((job) => {
                        const badge = getJobBadge(job.status);
                        return (
                            <tr key={job.jobId}>
                                <td>
                                    <span className={shared.cellPrimary}>{job.title}</span>
                                    <span className={shared.cellSecondary}>
                                        {job.category} • Đăng {formatDateVi(job.createdAt)}
                                    </span>
                                </td>
                                <td>
                                    <span className={shared.cellPrimary}>{job.companyName}</span>
                                    <span className={shared.cellSecondary}>Hạn nộp: {formatDateVi(job.deadline)}</span>
                                </td>
                                <td>
                                    <span className={shared.cellPrimary}>{job.salaryRange}</span>
                                    <span className={shared.cellSecondary}>{job.location}</span>
                                </td>
                                <td>
                                    {job.reportCount > 0 ? (
                                        <Badge variant="danger" size="sm">{job.reportCount} lượt</Badge>
                                    ) : (
                                        <span className={shared.cellSecondary}>Không có</span>
                                    )}
                                </td>
                                <td>
                                    <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                                </td>
                                <td>
                                    <div className={shared.actionGroup}>
                                        <button
                                            type="button"
                                            className={shared.iconActionBtn}
                                            onClick={() => onViewDetail(job)}
                                        >
                                            <Eye size={14} />
                                            Chi tiết
                                        </button>

                                        {job.status === "ACTIVE" && (
                                            <button
                                                type="button"
                                                className={`${shared.iconActionBtn} ${shared.btnWarn}`}
                                                disabled={isSubmitting}
                                                onClick={() => onOpenModerate(job, "HIDDEN")}
                                            >
                                                <EyeOff size={14} />
                                                Ẩn tin
                                            </button>
                                        )}

                                        {job.status !== "REMOVED" && (
                                            <button
                                                type="button"
                                                className={`${shared.iconActionBtn} ${shared.btnReject}`}
                                                disabled={isSubmitting}
                                                onClick={() => onOpenModerate(job, "REMOVED")}
                                            >
                                                <Trash2 size={14} />
                                                Gỡ bỏ
                                            </button>
                                        )}

                                        {job.status === "HIDDEN" && (
                                            <button
                                                type="button"
                                                className={`${shared.iconActionBtn} ${shared.btnApprove}`}
                                                disabled={isSubmitting}
                                                onClick={() => onRestoreJob(job)}
                                            >
                                                <RotateCcw size={14} />
                                                Hiện lại
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/* ─────────────────────────── AdminJobDetailModal ─────────────────────────── */
interface AdminJobDetailModalProps {
    job: AdminJobItem | null;
    isSubmitting: boolean;
    onClose: () => void;
    onOpenModerate: (job: AdminJobItem, nextStatus: "HIDDEN" | "REMOVED") => void;
    onRestore: (job: AdminJobItem) => void;
}

export function AdminJobDetailModal({ job, isSubmitting, onClose, onOpenModerate, onRestore }: AdminJobDetailModalProps) {
    return (
        <Modal
            isOpen={Boolean(job)}
            onClose={onClose}
            title="Chi tiết tin tuyển dụng"
            footer={
                job ? (
                    <div className={shared.modalFooterActions}>
                        <Button variant="outline" onClick={onClose}>Đóng</Button>

                        {job.status === "HIDDEN" && (
                            <Button variant="primary" loading={isSubmitting} onClick={() => onRestore(job)}>
                                Hiện lại tin
                            </Button>
                        )}

                        {job.status === "ACTIVE" && (
                            <Button variant="secondary" onClick={() => onOpenModerate(job, "HIDDEN")}>
                                Ẩn tin
                            </Button>
                        )}

                        {job.status !== "REMOVED" && (
                            <Button variant="danger" onClick={() => onOpenModerate(job, "REMOVED")}>
                                Gỡ bỏ tin vi phạm
                            </Button>
                        )}
                    </div>
                ) : null
            }
        >
            {job && (
                <>
                    <div className={shared.detailGrid}>
                        <div className={`${shared.detailItem} ${shared.detailItemFull}`}>
                            <span className={shared.detailLabel}>Tiêu đề tin tuyển dụng</span>
                            <span className={shared.detailValue}>{job.title}</span>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Doanh nghiệp đăng tin</span>
                            <span className={shared.detailValue}>{job.companyName}</span>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Mức lương &amp; Địa điểm</span>
                            <span className={shared.detailValue}>{job.salaryRange} • {job.location}</span>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Trạng thái</span>
                            <Badge variant={getJobBadge(job.status).variant} size="sm">
                                {getJobBadge(job.status).label}
                            </Badge>
                        </div>
                    </div>

                    {job.reportCount > 0 && (
                        <div className={styles.reportAlert}>
                            <strong>Có {job.reportCount} lượt báo cáo từ người dùng:</strong>
                            <ul>
                                {job.reportReasons.map((reason) => (
                                    <li key={reason}>{reason}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className={styles.jobSection}>
                        <h3>Mô tả công việc</h3>
                        <p className={styles.jobDescription}>{job.description}</p>
                    </div>

                    <div className={styles.jobSection}>
                        <h3>Yêu cầu ứng viên</h3>
                        <ul className={styles.reqList}>
                            {job.requirements.map((req) => (
                                <li key={req}>{req}</li>
                            ))}
                        </ul>
                    </div>

                    {job.moderationReason && (
                        <div className={styles.moderationNote}>
                            <strong>Ghi chú kiểm duyệt:</strong> {job.moderationReason}
                        </div>
                    )}
                </>
            )}
        </Modal>
    );
}

/* ─────────────────────────── AdminModerateJobModal ─────────────────────────── */
const VIOLATION_PRESETS = [
    { label: "Tin spam / đăng trùng lặp nhiều lần",       value: "Spam / đăng trùng lặp nhiều lần" },
    { label: "Dấu hiệu lừa đảo / thu phí ứng viên",       value: "Dấu hiệu lừa đảo hoặc yêu cầu đóng phí trái phép" },
    { label: "Nội dung sai sự thật / vi phạm tiêu chuẩn", value: "Nội dung sai sự thật hoặc vi phạm tiêu chuẩn cộng đồng" },
    { label: "Lý do khác",                                 value: "OTHER" },
];

interface AdminModerateJobModalProps {
    target: { job: AdminJobItem; nextStatus: "HIDDEN" | "REMOVED" } | null;
    presetReason: string;
    customReason: string;
    reasonError: string;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirm: () => void;
    onPresetChange: (value: string) => void;
    onCustomChange: (value: string) => void;
}

export function AdminModerateJobModal({
    target, presetReason, customReason, reasonError, isSubmitting,
    onClose, onConfirm, onPresetChange, onCustomChange,
}: AdminModerateJobModalProps) {
    return (
        <Modal
            isOpen={Boolean(target)}
            onClose={onClose}
            title={target?.nextStatus === "HIDDEN" ? "Ẩn tin tuyển dụng" : "Gỡ bỏ tin tuyển dụng vi phạm"}
            footer={
                <div className={shared.modalFooterActions}>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Hủy</Button>
                    <Button variant="danger" loading={isSubmitting} onClick={onConfirm}>
                        {target?.nextStatus === "HIDDEN" ? "Xác nhận ẩn tin" : "Xác nhận gỡ bỏ"}
                    </Button>
                </div>
            }
        >
            {target && (
                <div className={styles.formStack}>
                    <p className={styles.confirmText}>
                        {target.nextStatus === "HIDDEN"
                            ? `Tin "${target.job.title}" sẽ bị tạm ẩn khỏi danh sách tìm kiếm.`
                            : `Tin "${target.job.title}" sẽ bị gỡ bỏ vĩnh viễn do vi phạm tiêu chuẩn sàn.`}
                    </p>

                    <Select
                        label="Nhóm lý do vi phạm *"
                        value={presetReason}
                        onChange={(e) => onPresetChange(e.target.value)}
                        options={VIOLATION_PRESETS}
                        placeholder="Chọn nhóm lý do"
                    />

                    <Textarea
                        label={presetReason === "OTHER" ? "Chi tiết lý do *" : "Ghi chú thêm (tùy chọn)"}
                        placeholder="Mô tả cụ thể dấu hiệu spam, lừa đảo hoặc vi phạm..."
                        rows={3}
                        value={customReason}
                        onChange={(e) => onCustomChange(e.target.value)}
                        error={reasonError}
                    />
                </div>
            )}
        </Modal>
    );
}

/* ─────────────────────────── AdminJobsView (Pure UI) ─────────────────────────── */
export interface AdminJobsViewProps {
    jobs: AdminJobItem[];
    statusFilter: JobFilterStatus;
    keyword: string;
    page: number;
    totalPages: number;
    total: number;
    isMockData: boolean;
    isLoading: boolean;
    isSubmitting: boolean;
    detailJob: AdminJobItem | null;
    moderateTarget: { job: AdminJobItem; nextStatus: "HIDDEN" | "REMOVED" } | null;
    presetReason: string;
    customReason: string;
    reasonError: string;
    toast: { message: string; type: "success" | "error" | "info" } | null;
    onStatusFilterChange: (status: JobFilterStatus) => void;
    onKeywordChange: (keyword: string) => void;
    onPageChange: (page: number) => void;
    onSelectJob: (job: AdminJobItem | null) => void;
    onOpenModerate: (job: AdminJobItem, nextStatus: "HIDDEN" | "REMOVED") => void;
    onCloseModerate: () => void;
    onConfirmModerate: () => void;
    onRestoreJob: (job: AdminJobItem) => void;
    onPresetReasonChange: (value: string) => void;
    onCustomReasonChange: (value: string) => void;
    onCloseToast: () => void;
}

export default function AdminJobsView({
    jobs,
    statusFilter,
    keyword,
    page,
    totalPages,
    total,
    isMockData,
    isLoading,
    isSubmitting,
    detailJob,
    moderateTarget,
    presetReason,
    customReason,
    reasonError,
    toast,
    onStatusFilterChange,
    onKeywordChange,
    onPageChange,
    onSelectJob,
    onOpenModerate,
    onCloseModerate,
    onConfirmModerate,
    onRestoreJob,
    onPresetReasonChange,
    onCustomReasonChange,
    onCloseToast,
}: AdminJobsViewProps) {
    return (
        <>
            {toast && <Toast message={toast.message} type={toast.type} onClose={onCloseToast} />}

            <div className={shared.page}>
                <div className={shared.pageHeader}>
                    <div className={shared.pageTitle}>
                        <h1>KIỂM DUYỆT TIN TUYỂN DỤNG</h1>
                        <p>Giám sát toàn bộ tin tuyển dụng trên sàn; ẩn hoặc gỡ bỏ tin spam, lừa đảo và vi phạm tiêu chuẩn.</p>
                    </div>
                </div>

                {isMockData && (
                    <div className={shared.mockNotice} role="status">
                        <Info size={16} />
                        <span>Đang dùng dữ liệu mô phỏng (chế độ dev) do API <code>/api/v1/admin/jobs</code> chưa phản hồi.</span>
                    </div>
                )}

                <div className={shared.toolbarCard}>
                    <div className={shared.tabsRow}>
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                className={`${shared.tabBtn} ${statusFilter === tab.value ? shared.tabBtnActive : ""}`}
                                onClick={() => onStatusFilterChange(tab.value)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <div className={shared.filtersRow}>
                        <div className={shared.searchCol}>
                            <Input
                                placeholder="Tìm theo tiêu đề công việc, công ty đăng hoặc ngành nghề..."
                                leftIcon={<Search size={17} />}
                                value={keyword}
                                onChange={(e) => onKeywordChange(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className={shared.tableCard}>
                    {isLoading ? (
                        <div className={shared.loadingCenter}>
                            <Spinner size="md" label="Đang tải danh sách tin tuyển dụng..." />
                        </div>
                    ) : (
                        <>
                            <AdminJobTable
                                jobs={jobs}
                                isLoading={false}
                                isSubmitting={isSubmitting}
                                onViewDetail={onSelectJob}
                                onOpenModerate={onOpenModerate}
                                onRestoreJob={onRestoreJob}
                            />

                            {jobs.length > 0 && (
                                <div className={shared.tableFooter}>
                                    <span>Tổng cộng {total} tin tuyển dụng</span>
                                    <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <AdminJobDetailModal
                job={detailJob}
                isSubmitting={isSubmitting}
                onClose={() => onSelectJob(null)}
                onOpenModerate={onOpenModerate}
                onRestore={onRestoreJob}
            />

            <AdminModerateJobModal
                target={moderateTarget}
                presetReason={presetReason}
                customReason={customReason}
                reasonError={reasonError}
                isSubmitting={isSubmitting}
                onClose={onCloseModerate}
                onConfirm={onConfirmModerate}
                onPresetChange={onPresetReasonChange}
                onCustomChange={onCustomReasonChange}
            />
        </>
    );
}
