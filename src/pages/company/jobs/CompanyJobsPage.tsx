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
import { COMPANY_JOB_PREVIEW_ITEMS, stageCountsByJob, stageLabels } from "../../../constants/jobPreviewData";
import { type JobPreview } from "../../../types/jobTypes";
import { isSessionJob, jobService } from "../../../services/jobService";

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

    const [jobs, setJobs] = useState<JobPreview[]>(() => jobService.getStoredJobs());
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
        location.pathname === "/company/jobs/create" || Boolean(editingJob);

    const visibleJobs = useMemo(() => {
        return jobs.filter((job) => {
            const matchesTab =
                activeTab === "Tất cả tin" || job.status === activeTab;
            const searchText = searchable([job.title, job.category, job.location, ...job.requirements].join(" "));
            const matchesSearch =
                !search.trim() ||
                searchText.includes(searchable(search));

            return matchesTab && matchesSearch && (!category || job.category === category);
        }).sort((a, b) => sort === "applicants" ? b.applicants - a.applicants : sort === "title" ? a.title.localeCompare(b.title, "vi") : 0);
    }, [activeTab, jobs, search, category, sort]);
    const focused = visibleJobs.find(job => job.id === focusId) ?? visibleJobs[0];

    const counts = useMemo(() => ({
        "Tất cả tin": jobs.length,
        "Đang mở": jobs.filter((job) => job.status === "Đang mở").length,
        "Đã đóng": jobs.filter((job) => job.status === "Đã đóng").length,
        "Bản nháp": jobs.filter((job) => job.status === "Bản nháp").length,
    }), [jobs]);

    const handleOpenCreateForm = () => {
        setEditingJob(null);
        setFormSession((currentSession) => currentSession + 1);
        navigate("/company/jobs/create");
    };

    const handleCloseForm = () => {
        setEditingJob(null);

        if (location.pathname === "/company/jobs/create") {
            navigate("/company/jobs");
        }
    };

    const handleSaveJob = async (draft: JobDraft) => {
        if (editingJob) {
            const updated = await jobService.updateJob(editingJob.id, draft);
            setJobs((current) => current.map((j) => (j.id === updated.id ? updated : j)));
            setNotice(`Đã cập nhật “${draft.title}” trong danh sách của phiên này.`);
        } else {
            const created = await jobService.createJob(draft);
            setJobs((current) => [created, ...current]);
            setActiveTab("Đang mở");
            setNotice(`Đã lưu “${draft.title}” vào danh sách của phiên này.`);
        }
        handleCloseForm();
    };

    const handleToggleStatus = async (job: JobPreview) => {
        if (updatingId) return;
        const status = job.status === "Đang mở" ? "Đã đóng" : "Đang mở";
        setStatusError("");
        setNotice("");
        setUpdatingId(job.id);
        try {
            await jobService.setJobStatus(job, status);
            setJobs((items) => items.map(item => item.id === job.id ? { ...item, status } : item));
            setNotice(`Đã chuyển “${job.title}” thành “${status}” trong phiên này.`);
        } catch {
            setStatusError("Không lưu được trạng thái tin. Hãy thử lại.");
        } finally {
            setUpdatingId(null);
        }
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
                        { label: "Lượt ứng tuyển", count: jobs.reduce((total, job) => total + job.applicants, 0), icon: Users, color: styles.summaryViolet },
                    ].map(({ label, count, icon: Icon, color }) => (
                        <div className={styles.summaryCard} key={label}>
                            <span className={`${styles.summaryIcon} ${color}`}><Icon size={19} aria-hidden="true" /></span>
                            <span className={styles.summaryLabel}>{label}</span>
                            <strong>{String(count).padStart(2, "0")}</strong>
                        </div>
                    ))}
                </section>
                <section className={c.filters}>
                    <div className={styles.panelTitleRow}>
                        <div><h2>Tin tuyển dụng</h2><small>Danh sách khởi tạo từ 4 tin mẫu. Các thay đổi được lưu trong phiên.</small></div>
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
                            <option value="default">Thứ tự đăng tin</option><option value="applicants">Nhiều ứng viên nhất</option><option value="title">Tên vị trí A–Z</option>
                        </select>
                        <button className={s.textButton} onClick={() => { setCategory(""); setSearch(""); setSort("default"); setActiveTab("Tất cả tin"); }}>Xóa bộ lọc</button>
                    </div></section>

                    {statusError && <p className={s.error} role="alert">{statusError}</p>}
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
                                <div><dt>Ứng viên</dt><dd>{focused.applicants}</dd></div>
                                <div><dt>Cấp bậc</dt><dd>{focused.level || "—"}</dd></div>
                                <div><dt>Hình thức</dt><dd>{focused.workType || "—"}</dd></div>
                            </dl>
                            {stageCountsByJob[focused.id] && <section>
                                <h3>Tiến trình tuyển dụng</h3><small>Phân bố hồ sơ mẫu</small>
                                {stageCountsByJob[focused.id]?.map((count, i) => <div className={c.stage} key={stageLabels[i]}>
                                    <span>{stageLabels[i]}</span><strong>{count}</strong>
                                    <progress value={count} max={focused.applicants || 1} aria-label={stageLabels[i]} />
                                </div>)}
                            </section>}
                            <p>{focused.description}</p>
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
                    Bạn có chắc chắn muốn xóa tin tuyển dụng “{deletingJob?.title}”? Tin sẽ được gỡ khỏi danh sách trong phiên này.
                </p>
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
                <span className={c.strip}><Users size={15} /> {job.applicants} ứng viên · Hạn nộp {job.deadline || "—"}
                    {COMPANY_JOB_PREVIEW_ITEMS.some(sample => sample.id === job.id) && " · Tin mẫu"}
                    {!isSessionJob(job) && " · Chưa kết nối đổi trạng thái và xóa tin trên máy chủ"}
                </span>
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
                        disabled={updatingId !== null || !isSessionJob(job)}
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
                        disabled={!isSessionJob(job)}
                        title="Xóa tin tuyển dụng"
                        aria-label={`Xóa ${job.title}`}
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
        : status === "Bản nháp" ? "Mở tuyển trong phiên" : "Mở lại tin trong phiên";
}

export default CompanyJobsPage;
