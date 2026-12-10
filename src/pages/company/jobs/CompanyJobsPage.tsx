import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    BriefcaseBusiness,
    CirclePlus,
    FileText,
    Eye,
    Pencil,
    Power,
    Search,
    Trash2,
    Users,
    CheckCircle2,
} from "lucide-react";

import { ROUTES } from "../../../routers/routePaths";
import c from "../../../features/company/recruitment/recruitment-ui/Console.module.css";
import Badge from "../../../components/common/badge/Badge";
import Button from "../../../components/common/button/Button";
import Input from "../../../components/common/input/Input";
import Modal from "../../../components/common/modal/Modal";
import JobFormModal from "../../../features/company/jobs/job-form-modal/JobFormModal";
import type { JobDraft } from "../../../features/company/jobs/job-form-modal/JobFormModal";
import { Spinner } from "../../../components/common";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { useJobDetail } from "../../../components/shared/jobs/useJobDetail";
import { type JobPreview } from "../../../types/jobTypes";
import { jobService } from "../../../services/jobService";
import { apiErrorMessage } from "../../../services/api";

import s from "../../../features/company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import { searchable } from "../../../features/company/recruitment/recruitment-data/recruitmentUtils";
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

    const { jobs, loading, error, reload } = useJobListings(jobService.listCompanyJobs);
    const [activeTab, setActiveTab] = useState<JobTab>("Tất cả tin");
    const [category, setCategory] = useState("");
    const [sort, setSort] = useState("default");
    const [focusId, setFocusId] = useState("");
    const [search, setSearch] = useState("");
    const [editingJob, setEditingJob] = useState<JobPreview | null>(null);
    const [deletingJob, setDeletingJob] = useState<JobPreview | null>(null);
    const [notice, setNotice] = useState("");
    const [statusError, setStatusError] = useState("");
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [formSession, setFormSession] = useState(0);

    const formOpen =
        location.pathname === ROUTES.RECRUITER.JOB_CREATE || Boolean(editingJob);

    const visibleJobs = useMemo(() => {
        return jobs.filter((job) => {
            const matchesTab =
                activeTab === "Tất cả tin" || job.status === activeTab;
            const searchText = searchable([job.title, job.category, job.location, ...job.requirements].join(" "));
            const matchesSearch =
                !search.trim() ||
                searchText.includes(searchable(search));

            return matchesTab && matchesSearch && (!category || job.category === category);
        }).sort((a, b) => sort === "applicants"
            ? (b.applicants ?? 0) - (a.applicants ?? 0)
            : sort === "title" ? a.title.localeCompare(b.title, "vi") : 0);
    }, [activeTab, jobs, search, category, sort]);
    const focused = visibleJobs.find(job => job.id === focusId) ?? visibleJobs[0];
    const focusedDetail = useJobDetail(focused?.id, jobService.getCompanyJobDetail);

    const counts = useMemo(() => ({
        "Tất cả tin": jobs.length,
        "Đang mở": jobs.filter((job) => job.status === "Đang mở").length,
        "Đã đóng": jobs.filter((job) => job.status === "Đã đóng").length,
        "Bản nháp": jobs.filter((job) => job.status === "Bản nháp").length,
    }), [jobs]);

    const handleOpenCreateForm = () => {
        setEditingJob(null);
        setFormSession((currentSession) => currentSession + 1);
        navigate(ROUTES.RECRUITER.JOB_CREATE);
    };

    const handleCloseForm = () => {
        setEditingJob(null);

        if (location.pathname === ROUTES.RECRUITER.JOB_CREATE) {
            navigate(ROUTES.RECRUITER.JOBS, { replace: true });
        }
    };

    const handleSaveJob = async (draft: JobDraft) => {
        const saved = editingJob
            ? await jobService.updateJob(editingJob, draft)
            : await jobService.createJob(draft);
        setFocusId(saved.id);
        setActiveTab(saved.status);
        setStatusError("");
        setNotice(`Đã lưu tin “${saved.title}”.`);
        handleCloseForm();
        reload();
        focusedDetail.reload();
    };

    const handleToggleStatus = (job: JobPreview) => {
        if (job.status === "Đang mở") {
            setDeletingJob(job);
            return;
        }
        void updateStatusToOpen(job);
    };

    async function updateStatusToOpen(job: JobPreview) {
        if (updatingId) return;
        setStatusError("");
        setNotice("");
        setUpdatingId(job.id);
        try {
            const detail = focusedDetail.job?.id === job.id ? focusedDetail.job : await jobService.getCompanyJobDetail(job.id);
            await jobService.updateJob(detail, detail, "OPEN");
            setNotice(`Đã mở tuyển cho “${job.title}”.`);
            reload();
            focusedDetail.reload();
        } catch (error) {
            setStatusError(apiErrorMessage(error, "Không lưu được trạng thái tin. Hãy thử lại."));
        } finally {
            setUpdatingId(null);
        }
    }

    const handleDeleteJob = async () => {
        if (!deletingJob || updatingId) return;
        setUpdatingId(deletingJob.id);
        setStatusError("");
        setNotice("");
        try {
            await jobService.closeJob(deletingJob.id);
            setNotice(`Đã đóng tin “${deletingJob.title}”.`);
            setDeletingJob(null);
            reload();
            focusedDetail.reload();
        } catch (error) {
            setStatusError(apiErrorMessage(error, "Không đóng được tin tuyển dụng. Hãy thử lại."));
        } finally {
            setUpdatingId(null);
        }
    };

    const handleEditJob = async (job: JobPreview) => {
        if (updatingId) return;
        setUpdatingId(job.id);
        setStatusError("");
        try {
            setEditingJob(focusedDetail.job?.id === job.id ? focusedDetail.job : await jobService.getCompanyJobDetail(job.id));
            setFormSession((currentSession) => currentSession + 1);
        } catch (error) {
            setStatusError(apiErrorMessage(error, "Không tải được nội dung tin để chỉnh sửa."));
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <>
            <div className={s.page}>
                <header className={s.heading}>
                    <div>
                        <h1>Quản lý tuyển dụng</h1>
                        <p>Đăng tin, theo dõi hồ sơ và cập nhật trạng thái từng vị trí.</p>
                    </div>
                    <div className={c.tools}>
                    <Link className={s.textButton} to={ROUTES.RECRUITER.DASHBOARD}>Tổng quan tuyển dụng →</Link>
                    <Button
                        type="button"
                        onClick={handleOpenCreateForm}
                    >
                        <CirclePlus size={17} />
                        Đăng tin tuyển dụng mới
                    </Button></div>
                </header>
                <section className={styles.summaryGrid} aria-label="Tổng quan tin tuyển dụng">
                    {[
                        { label: "Tổng tin tuyển dụng", count: jobs.length, icon: FileText, color: styles.summaryBlue },
                        { label: "Đang mở tuyển", count: counts["Đang mở"], icon: Eye, color: styles.summaryGreen },
                        { label: "Lượt ứng tuyển", count: "—", icon: Users, color: styles.summaryViolet },
                    ].map(({ label, count, icon: Icon, color }) => (
                        <div className={styles.summaryCard} key={label}>
                            <span className={`${styles.summaryIcon} ${color}`}><Icon size={19} aria-hidden="true" /></span>
                            <span className={styles.summaryLabel}>{label}</span>
                            <strong>{typeof count === "number" ? String(count).padStart(2, "0") : count}</strong>
                        </div>
                    ))}
                </section>
                <section className={c.filters}>
                    <div className={styles.panelTitleRow}>
                        <div><h2>Tin tuyển dụng</h2><small>Danh sách tin của doanh nghiệp.</small></div>
                        <span className={styles.previewCount}>{visibleJobs.length} tin</span>
                    </div>
                    <div
                        className={styles.jobTabs}
                        role="group"
                        aria-label="Lọc theo trạng thái"
                    >
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                aria-pressed={activeTab === tab}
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

                    <div className={c.tools}>
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            aria-label="Tìm tin tuyển dụng"
                            placeholder="Tìm vị trí, chuyên môn, địa điểm"
                            leftIcon={<Search size={17} />}
                        />
                        <select aria-label="Chuyên môn" value={category} onChange={e => setCategory(e.target.value)}>
                            <option value="">Tất cả chuyên môn</option>
                            {[...new Set(jobs.map(job => job.category))].map(value => <option key={value}>{value}</option>)}
                        </select>
                        <select aria-label="Sắp xếp tin" value={sort} onChange={e => setSort(e.target.value)}>
                            <option value="default">Thứ tự đăng tin</option><option value="applicants" disabled>Nhiều ứng viên nhất</option><option value="title">Tên vị trí A–Z</option>
                        </select>
                        <button className={s.textButton} onClick={() => { setCategory(""); setSearch(""); setSort("default"); setActiveTab("Tất cả tin"); }}>Xóa bộ lọc</button>
                    </div></section>

                    {statusError && <p className={s.error} role="alert">{statusError}</p>}
                    {notice && (
                        <div className={styles.inlineNotice} role="status" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <CheckCircle2 size={16} color="var(--color-success)" />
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

                    {loading ? <Spinner label="Đang tải tin tuyển dụng…" /> : error ? (
                        <div className={styles.emptyState} role="alert">
                            <p>Không tải được danh sách tin tuyển dụng.</p>
                            <Button type="button" variant="outline" onClick={reload}>Thử lại</Button>
                        </div>
                    ) : focused ? (
                        <div className={c.split}><JobCards
                            selectedId={focused.id}
                            onSelect={setFocusId}
                            updatingId={updatingId}
                            jobs={visibleJobs}
                            onEdit={handleEditJob}
                            onToggleStatus={handleToggleStatus}
                            onRequestDelete={setDeletingJob}
                        />
                        <aside className={c.inspector}>
                            <small>THÔNG TIN TUYỂN DỤNG</small><h2>{focused.title}</h2>
                            <dl className={c.info}>
                                <div><dt>Trạng thái</dt><dd>{focused.status}</dd></div>
                                <div><dt>Ứng viên</dt><dd>{focused.applicants ?? "—"}</dd></div>
                                <div><dt>Cấp bậc</dt><dd>{focused.level || "—"}</dd></div>
                                <div><dt>Hình thức</dt><dd>{focused.workType || "—"}</dd></div>
                            </dl>
                            <p>{focusedDetail.loading ? "Đang tải mô tả…" : focusedDetail.job?.description || focused.description || "Chưa có mô tả tin."}</p>
                            {focused.status === "Đang mở" && <Link className={s.primaryLink} to={ROUTES.RECRUITER.CANDIDATES + "?" + new URLSearchParams({job: focused.title})}>Xem ứng viên phù hợp →</Link>}
                        </aside></div>
                    ) : (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>
                                <Search size={24} />
                            </div>
                            <h3>
                                {jobs.length ? "Không tìm thấy tin tuyển dụng" : "Chưa có tin tuyển dụng"}
                            </h3>
                            <p>
                                {jobs.length ? "Thử đổi từ khóa hoặc chọn trạng thái khác." : "Đăng tin đầu tiên để bắt đầu tuyển dụng."}
                            </p>
                        </div>
                    )}

            </div>

            <JobFormModal
                key={formSession}
                isOpen={formOpen}
                job={editingJob}
                onClose={handleCloseForm}
                onSave={handleSaveJob}
            />

            <Modal
                isOpen={Boolean(deletingJob)}
                onClose={() => { if (!updatingId) setDeletingJob(null); }}
                title="Xác nhận đóng tin tuyển dụng"
                footer={(
                    <div className={styles.formFooter}>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={Boolean(updatingId)}
                            onClick={() => setDeletingJob(null)}
                        >
                            Hủy bỏ
                        </Button>
                        <Button
                            type="button"
                            variant="danger"
                            loading={Boolean(updatingId)}
                            onClick={handleDeleteJob}
                        >
                            Đóng tin tuyển dụng
                        </Button>
                    </div>
                )}
            >
                <p className={styles.deletePrompt}>
                    Đóng tin “{deletingJob?.title}”? Ứng viên sẽ không còn thấy tin trong danh sách đang mở.
                </p>
                {statusError && <p role="alert">{statusError}</p>}
            </Modal>
        </>
    );
}

interface JobCardsProps {
    selectedId: string;
    onSelect: (id: string) => void;
    updatingId: string | null;
    jobs: JobPreview[];
    onEdit: (job: JobPreview) => void;
    onToggleStatus: (job: JobPreview) => void;
    onRequestDelete: (job: JobPreview) => void;
}

function JobCards({ selectedId, onSelect, jobs, updatingId, onEdit, onToggleStatus, onRequestDelete }: JobCardsProps) {
    return <section className={c.stream} aria-label="Danh sách tin tuyển dụng">
        {jobs.map(job => <article className={c.interactiveRecord} key={job.id} data-selected={job.id === selectedId}>
            <div className={c.body}>
                <div className={c.row}>
                    <h3><button className={`${c.titleButton} ${c.cardAction}`} aria-pressed={job.id === selectedId} onClick={() => onSelect(job.id)}>{job.title}</button></h3>
                    <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                </div>
                <div className={c.strip}><BriefcaseBusiness size={14} /> {job.category} · {job.location} · {job.salary}</div>
                <div className={c.chips}>{job.requirements.map((req, index) => <span key={index}>{req}</span>)}</div>
            </div>
            <footer className={c.foot}>
                <span className={c.strip}><Users size={15} /> {job.applicants ?? "—"} ứng viên · Hạn nộp {job.deadline || "—"}
                </span>
                <div className={styles.rowActions}>
                    <button
                        type="button"
                        title="Chỉnh sửa tin tuyển dụng"
                        disabled={updatingId !== null}
                        aria-label={`Chỉnh sửa ${job.title}`}
                        onClick={() => onEdit(job)}
                    >
                        <Pencil size={16} />
                    </button>
                    <button
                        type="button"
                        disabled={updatingId !== null}
                        aria-busy={updatingId === job.id}
                        title={getStatusActionLabel(job.status)}
                        aria-label={getStatusActionLabel(job.status)}
                        onClick={() => onToggleStatus(job)}
                    >
                        <Power size={16} />
                    </button>
                    <button
                        type="button"
                        className={styles.deleteAction}
                        disabled={updatingId !== null || job.status === "Đã đóng"}
                        title="Đóng tin tuyển dụng"
                        aria-label={`Đóng ${job.title}`}
                        onClick={() => onRequestDelete(job)}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </footer>
        </article>)}
    </section>;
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
        : status === "Bản nháp" ? "Mở tuyển" : "Mở lại tin";
}

export default CompanyJobsPage;
