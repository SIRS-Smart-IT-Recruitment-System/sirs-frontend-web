import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useLocation, useMatch, useNavigate } from "react-router-dom";
import {
    ArrowUpRight,
    BriefcaseBusiness,
    CirclePlus,
    Eye,
    FileText,
    Pencil,
    Power,
    Search,
    Trash2,
    Users,
    CheckCircle2,
} from "lucide-react";

import Badge from "../../../components/common/badge/Badge.tsx";
import Button from "../../../components/common/button/Button.tsx";
import Dropdown from "../../../components/common/dropdown/Dropdown";
import Input from "../../../components/common/input/Input.tsx";
import Modal from "../../../components/common/modal/Modal.tsx";
import JobFormModal from "../../../features/company/jobs/job-form-modal/JobFormModal.tsx";
import type { JobDraft } from "../../../features/company/jobs/job-form-modal/JobFormModal.tsx";
import JobsPreviewLayout from "../../../components/shared/jobs/jobs-preview-layout/JobsPreviewLayout";
import JobEmptyState from "../../../components/shared/jobs/job-empty-state/JobEmptyState";
import { ROUTES } from "../../../routers/routePaths";
import type { JobPreview } from "../../../types/jobTypes";
import { jobService } from "../../../services/jobService";

import styles from "./CompanyJobsPage.module.css";

type JobTab = "Tất cả tin" | "Đang mở" | "Đã đóng" | "Bản nháp";

const tabs: JobTab[] = [
    "Tất cả tin",
    "Đang mở",
    "Đã đóng",
    "Bản nháp",
];

function CompanyJobsPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const isCreateRoute = Boolean(useMatch(ROUTES.RECRUITER.JOB_CREATE));

    const [jobs, setJobs] = useState<JobPreview[]>(() => jobService.getStoredJobs());
    const [activeTab, setActiveTab] = useState<JobTab>("Tất cả tin");
    const [search, setSearch] = useState("");
    const [dateOrder, setDateOrder] = useState("newest");
    const [editingJob, setEditingJob] = useState<JobPreview | null>(null);
    const [deletingJob, setDeletingJob] = useState<JobPreview | null>(null);
    const [notice, setNotice] = useState("");
    const [formSession, setFormSession] = useState(0);

    const formOpen = isCreateRoute || Boolean(editingJob);

    const visibleJobs = useMemo(() => {
        const matching = jobs.filter((job) => {
            const matchesTab =
                activeTab === "Tất cả tin" || job.status === activeTab;
            const searchText = `${job.title} ${job.category}`
                .toLocaleLowerCase("vi");
            const matchesSearch =
                !search.trim() ||
                searchText.includes(search.trim().toLocaleLowerCase("vi"));

            return matchesTab && matchesSearch;
        });
        return matching.sort((first, second) => {
            const a = first.postedDaysAgo;
            const b = second.postedDaysAgo;
            if (a === undefined || b === undefined) {
                return Number(a === undefined) - Number(b === undefined);
            }
            return dateOrder === "oldest" ? b - a : a - b;
        });
    }, [activeTab, dateOrder, jobs, search]);

    const counts = useMemo(() => ({
        "Tất cả tin": jobs.length,
        "Đang mở": jobs.filter((job) => job.status === "Đang mở").length,
        "Đã đóng": jobs.filter((job) => job.status === "Đã đóng").length,
        "Bản nháp": jobs.filter((job) => job.status === "Bản nháp").length,
    }), [jobs]);

    const handleOpenCreateForm = () => {
        setEditingJob(null);
        setFormSession((currentSession) => currentSession + 1);
        navigate(ROUTES.RECRUITER.JOB_CREATE, {
            state: { fromJobList: true },
        });
    };

    const handleCloseForm = () => {
        setEditingJob(null);

        if (!isCreateRoute) return;

        if (location.state?.fromJobList === true) {
            navigate(-1);
        } else {
            navigate(ROUTES.RECRUITER.JOBS, { replace: true });
        }
    };

    const handleSaveJob = async (draft: JobDraft) => {
        try {
            if (editingJob) {
                const updated = await jobService.updateJob(editingJob.id, draft);
                setJobs((current) => current.map((j) => (j.id === updated.id ? updated : j)));
                setNotice(`Đã cập nhật tin tuyển dụng "${draft.title}" thành công.`);
            } else {
                const created = await jobService.createJob(draft);
                setJobs((current) => [created, ...current]);
                setActiveTab("Đang mở");
                setNotice(`Đã đăng tin tuyển dụng "${draft.title}" thành công! Vị trí đã sẵn sàng để đối soát nhân tài Git.`);
            }
        } catch (error) {
            console.error("Lỗi khi lưu tin tuyển dụng:", error);
            setNotice("Có lỗi xảy ra khi lưu tin tuyển dụng. Vui lòng thử lại.");
        }

        handleCloseForm();
    };

    const handleToggleStatus = async (job: JobPreview) => {
        await jobService.closeJob(job.id);
        const nextStatus: JobPreview["status"] =
            job.status === "Đang mở" ? "Đã đóng" : "Đang mở";

        setJobs((currentJobs) => currentJobs.map((currentJob) => {
            if (currentJob.id !== job.id) {
                return currentJob;
            }

            return {
                ...currentJob,
                status: nextStatus,
            };
        }));
        setNotice(`Đã chuyển trạng thái tin "${job.title}" thành “${nextStatus}”.`);
    };

    const handleDeleteJob = async () => {
        if (!deletingJob) {
            return;
        }

        await jobService.deleteJob(deletingJob.id);
        setJobs((currentJobs) => currentJobs.filter(
            (job) => job.id !== deletingJob.id
        ));
        setNotice(`Đã xóa tin tuyển dụng "${deletingJob.title}".`);
        setDeletingJob(null);
    };

    const handleEditJob = (job: JobPreview) => {
        setEditingJob(job);
        setFormSession((currentSession) => currentSession + 1);
    };

    return (
        <>
            <JobsPreviewLayout showPreviewNotice={false}>
                <section className={styles.companyJobsHero}>
                    <div>
                        <span className={styles.eyebrow}>
                            <BriefcaseBusiness size={15} />
                            KHÔNG GIAN TUYỂN DỤNG DOANH NGHIỆP
                        </span>
                        <h1>
                            Quản lý & Đăng tin tuyển dụng
                        </h1>
                        <p>
                            Đăng tin tuyển dụng mới và tự động kết nối với các ứng viên phù hợp đã thẩm định năng lực qua SIRS Git Engine.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={handleOpenCreateForm}
                    >
                        <CirclePlus size={17} />
                        Đăng tin tuyển dụng mới
                    </Button>
                </section>

                <section
                    className={styles.summaryGrid}
                    aria-label="Tổng quan tin tuyển dụng"
                >
                    <SummaryCard
                        icon={<FileText size={19} />}
                        iconClassName={styles.summaryBlue}
                        label="Tổng tin tuyển dụng"
                        value={jobs.length}
                        detail="Vị trí tuyển dụng"
                    />
                    <SummaryCard
                        icon={<Eye size={19} />}
                        iconClassName={styles.summaryGreen}
                        label="Đang mở tuyển"
                        value={counts["Đang mở"]}
                        detail="Sẵn sàng nhận hồ sơ & đối soát"
                    />
                    <SummaryCard
                        icon={<Users size={19} />}
                        iconClassName={styles.summaryViolet}
                        label="Lượt quan tâm"
                        value={jobs.reduce(
                            (total, job) => total + (job.applicants || 0),
                            0
                        )}
                        detail="Lập trình viên quan tâm"
                    />
                </section>

                <section className={styles.managementPanel}>
                    <div className={styles.panelTitleRow}>
                        <div>
                            <span className={styles.sectionKicker}>
                                DANH SÁCH
                            </span>
                            <h2>
                                Tin tuyển dụng của doanh nghiệp
                            </h2>
                        </div>
                        <span className={styles.previewCount}>
                            {visibleJobs.length} tin
                        </span>
                    </div>

                    <div
                        className={styles.jobTabs}
                        role="tablist"
                        aria-label="Lọc theo trạng thái"
                    >
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab}
                                className={
                                    activeTab === tab
                                        ? styles.jobTabActive
                                        : styles.jobTab
                                }
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                                <span>
                                    {counts[tab]}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className={styles.managementToolbar}>
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Tìm theo tên tin tuyển dụng..."
                            leftIcon={<Search size={17} />}
                        />
                        <Dropdown
                            compact
                            aria-label="Sắp xếp theo ngày đăng"
                            className={styles.sortButton}
                            value={dateOrder}
                            onValueChange={setDateOrder}
                            options={[
                                { value: "newest", label: "Mới đăng trước" },
                                { value: "oldest", label: "Cũ hơn trước" },
                            ]}
                        />
                    </div>

                    {notice && (
                        <div className={styles.inlineNotice} role="status" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <CheckCircle2 size={16} color="#16a34a" />
                            <span style={{ flex: 1 }}>{notice}</span>
                            <button
                                type="button"
                                onClick={() => setNotice("")}
                                aria-label="Đóng thông báo"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {visibleJobs.length > 0 ? (
                        <JobsTable
                            jobs={visibleJobs}
                            onEdit={handleEditJob}
                            onToggleStatus={handleToggleStatus}
                            onRequestDelete={setDeletingJob}
                        />
                    ) : (
                        <JobEmptyState
                            icon={<Search size={24} />}
                            title="Không tìm thấy tin tuyển dụng"
                            description="Thử đổi từ khóa hoặc chọn trạng thái khác."
                        />
                    )}

                    <div className={styles.tableFooter}>
                        <span>
                            Danh sách tin tuyển dụng chính thức của công ty
                        </span>
                        <button
                            type="button"
                            className={styles.textLink}
                            onClick={handleOpenCreateForm}
                        >
                            Đăng tin tuyển dụng mới
                            <ArrowUpRight size={15} />
                        </button>
                    </div>
                </section>
            </JobsPreviewLayout>

            <JobFormModal
                key={formSession}
                isOpen={formOpen}
                job={editingJob}
                onClose={handleCloseForm}
                onSave={handleSaveJob}
            />

            <Modal
                isOpen={Boolean(deletingJob)}
                onClose={() => setDeletingJob(null)}
                title="Xác nhận xóa tin tuyển dụng"
                footer={(
                    <div className={styles.formFooter}>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingJob(null)}
                        >
                            Hủy bỏ
                        </Button>
                        <Button
                            type="button"
                            variant="danger"
                            onClick={handleDeleteJob}
                        >
                            Xóa tin tuyển dụng
                        </Button>
                    </div>
                )}
            >
                <p className={styles.deletePrompt}>
                    Bạn có chắc chắn muốn xóa tin tuyển dụng “{deletingJob?.title}”? Tin sẽ được gỡ khỏi danh sách công khai và hệ thống sẽ ngừng đối soát ứng viên cho vị trí này.
                </p>
            </Modal>
        </>
    );
}

interface SummaryCardProps {
    icon: ReactNode;
    iconClassName: string;
    label: string;
    value: number;
    detail: string;
}

function SummaryCard({
    icon,
    iconClassName,
    label,
    value,
    detail,
}: SummaryCardProps) {
    return (
        <div className={styles.summaryCard}>
            <span className={`${styles.summaryIcon} ${iconClassName}`}>
                {icon}
            </span>
            <span className={styles.summaryLabel}>
                {label}
            </span>
            <strong>
                {value.toString().padStart(2, "0")}
            </strong>
            <small>
                {detail}
            </small>
        </div>
    );
}

interface JobsTableProps {
    jobs: JobPreview[];
    onEdit: (job: JobPreview) => void;
    onToggleStatus: (job: JobPreview) => void;
    onRequestDelete: (job: JobPreview) => void;
}

function JobsTable({
    jobs,
    onEdit,
    onToggleStatus,
    onRequestDelete,
}: JobsTableProps) {
    return (
        <div className={styles.tableScroller}>
            <table className={styles.jobsTable}>
                <thead>
                    <tr>
                        <th>
                            TIN TUYỂN DỤNG
                        </th>
                        <th>
                            TRẠNG THÁI
                        </th>
                        <th>
                            ỨNG VIÊN
                        </th>
                        <th>
                            HẠN NỘP
                        </th>
                        <th>
                            THAO TÁC
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {jobs.map((job) => (
                        <tr key={job.id}>
                            <td>
                                <div className={styles.tableJob}>
                                    <span className={styles.tableJobIcon}>
                                        <BriefcaseBusiness size={17} />
                                    </span>
                                    <span>
                                        <strong>
                                            {job.title}
                                        </strong>
                                        <small>
                                            {job.category} · {job.location}
                                        </small>
                                    </span>
                                </div>
                            </td>
                            <td>
                                <Badge
                                    variant={getStatusVariant(job.status)}
                                    size="sm"
                                >
                                    {job.status}
                                </Badge>
                            </td>
                            <td>
                                <span className={styles.applicantCount}>
                                    <Users size={15} />
                                    {job.applicants}
                                </span>
                            </td>
                            <td className={styles.deadlineCell}>
                                {job.deadline || "—"}
                            </td>
                            <td>
                                <div className={styles.rowActions}>
                                    <button
                                        type="button"
                                        title="Chỉnh sửa tin tuyển dụng"
                                        aria-label={`Chỉnh sửa ${job.title}`}
                                        onClick={() => onEdit(job)}
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        title={getStatusActionLabel(job.status)}
                                        aria-label={getStatusActionLabel(job.status)}
                                        onClick={() => onToggleStatus(job)}
                                    >
                                        <Power size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.deleteAction}
                                        title="Xóa tin tuyển dụng"
                                        aria-label={`Xóa ${job.title}`}
                                        onClick={() => onRequestDelete(job)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function getStatusVariant(
    status: JobPreview["status"]
): "success" | "default" | "warning" {
    if (status === "Đang mở") {
        return "success";
    }

    if (status === "Đã đóng") {
        return "default";
    }

    return "warning";
}

function getStatusActionLabel(status: JobPreview["status"]) {
    return status === "Đang mở"
        ? "Đóng tin tuyển dụng"
        : "Mở lại tin tuyển dụng";
}

export default CompanyJobsPage;
