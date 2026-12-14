import { submitApplication, type ApplicationCv } from "../../../../services/applicationService";
import { useState } from "react";
import type { ReactNode } from "react";
import { generatePath, Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowUpRight,
    BriefcaseBusiness,
    CalendarDays,
    Check,
    Clock3,
    MapPin,
    ShieldCheck,
    Sparkles,
    Wallet,
} from "lucide-react";

import Button from "../../../common/button/Button";
import FileUpload from "../../../common/file-upload/FileUpload";
import Modal from "../../../common/modal/Modal";
import Spinner from "../../../common/spinner/Spinner";
import JobsPreviewLayout from "../jobs-preview-layout/JobsPreviewLayout";
import JobEmptyState from "../job-empty-state/JobEmptyState";
import { useJobDetail } from "../useJobDetail";
import { jobDeadlineISO } from "../../../../constants/jobPreviewData";
import { ROLE } from "../../../../constants/role";
import { PUBLIC_JOB_RESULTS, ROUTES } from "../../../../routers/routePaths";

import styles from "./JobDetail.module.css";

function JobDetail({ publicView = false }: { publicView?: boolean }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { state } = useLocation();
    const [showApplyNote, setShowApplyNote] = useState(false);
    const [selectedCv, setSelectedCv] = useState<ApplicationCv | null>(null);
    const [sending, setSending] = useState(false);
    const [applyError, setApplyError] = useState("");
    const [shareInfo, setShareInfo] = useState("");
    const { job, loading, error, reload } = useJobDetail(id);
    const deadline = job?.deadline ? jobDeadlineISO(job.deadline) : undefined;
    const search = typeof state?.candidateJobSearch === "string" && state.candidateJobSearch.startsWith("?")
        ? state.candidateJobSearch : "";
    const dashboardSearch = state?.candidateDashboardSearch;
    const candidateBackPath = typeof dashboardSearch === "string" && (!dashboardSearch || dashboardSearch.startsWith("?"))
        ? { pathname: ROUTES.CANDIDATE.DASHBOARD, search: dashboardSearch, hash: PUBLIC_JOB_RESULTS.hash }
        : ROUTES.CANDIDATE.JOBS + search;
    const backPath = publicView ? PUBLIC_JOB_RESULTS : candidateBackPath;
    const isCandidate = Boolean(localStorage.getItem("accessToken"))
        && localStorage.getItem("role")?.toUpperCase() === ROLE.CANDIDATE;

    function openApplication() {
        if (!publicView) {
            setShowApplyNote(true);
        } else if (isCandidate && job) {
            navigate(generatePath(ROUTES.CANDIDATE.JOB_DETAIL, { id: job.id }));
        } else if (job) {
            navigate(ROUTES.LOGIN);
        }
    }

    async function shareJob() {
        if (!job) return;
        setShareInfo("");
        const path = generatePath(ROUTES.PUBLIC_JOB_DETAIL, { id: job.id });
        const url = new URL(path, window.location.origin).href;
        try {
            if (navigator.share) {
                await navigator.share({ title: job.title, url });
            } else {
                await navigator.clipboard.writeText(url);
                setShareInfo("Đã sao chép liên kết việc làm.");
            }
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") return;
            setShareInfo("Không thể chia sẻ tự động. Mở liên kết công khai để sao chép.");
        }
    }

    const handleCloseApplyPreview = () => {
        if (sending) return;
        setShowApplyNote(false);
        setSelectedCv(null);
        setApplyError("");
    };

    const apply = async () => {
        if (!job || !selectedCv || sending) return;
        setSending(true);
        setApplyError("");
        try {
            const result = await submitApplication(job.id, selectedCv);
            if ("error" in result) {
                setSelectedCv(result.cv);
                setApplyError(result.error);
                return;
            }
            navigate(ROUTES.CANDIDATE.APPLICATIONS + "?submission=" + encodeURIComponent(result.id));
        } finally { setSending(false); }
    };

    const handleCvChange = (file?: File) => {
        setSelectedCv(file?.size ? { file } : null);
        setApplyError(file?.size === 0 ? "Tệp CV trống. Vui lòng chọn tệp PDF khác." : "");
    };

    return (
        <>
            <JobsPreviewLayout
                className={publicView ? styles.publicDetail : undefined}
            >
                <button
                    type="button"
                    className={styles.backLink}
                    onClick={() => navigate(backPath)}
                >
                    <ArrowLeft size={17} />
                    Quay lại danh sách việc làm
                </button>

                {loading ? <Spinner label="Đang tải chi tiết việc làm…" /> : !job ? (
                    <JobEmptyState
                        icon={<BriefcaseBusiness size={25} />}
                        title={error ?? "Không tìm thấy tin tuyển dụng"}
                        description={error ? "Vui lòng thử tải lại." : "Tin này hiện không có trong danh sách việc làm."}
                    >
                        <Button
                            type="button"
                            onClick={error ? reload : () => navigate(backPath)}
                        >
                            {error ? "Thử lại" : "Mở danh sách việc làm"}
                        </Button>
                    </JobEmptyState>
                ) : (
                    <div className={styles.detailLayout}>
                        <div className={styles.detailMain}>
                            <section className={styles.detailHero}>
                                <div className={styles.companyMarkLarge}>
                                    {job.initials}
                                </div>

                                <div className={styles.detailHeroInfo}>
                                    <span className={styles.detailCompany}>
                                        {job.company}
                                        <ShieldCheck size={15} />
                                    </span>
                                    <h1>
                                        {job.title}
                                    </h1>
                                    <div className={styles.detailQuickMeta}>
                                        <span>
                                            <MapPin size={16} />
                                            {job.location}
                                        </span>
                                        <span>
                                            <BriefcaseBusiness size={16} />
                                            {job.level}
                                        </span>
                                        <span>
                                            <Clock3 size={16} />
                                            {job.workType}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    className={styles.shareButton}
                                    onClick={shareJob}
                                >
                                    <ArrowUpRight size={16} />
                                    Chia sẻ
                                </Button>
                            </section>
                            {shareInfo && (
                                <p
                                    className={styles.inlineNotice}
                                    role="status"
                                >
                                    {shareInfo}
                                </p>
                            )}

                            <JobDetailSection
                                icon={<BriefcaseBusiness size={18} />}
                                kicker="VỀ VỊ TRÍ"
                                title="Mô tả công việc"
                            >
                                <p className={styles.descriptionText}>
                                    {job.description}
                                </p>
                            </JobDetailSection>

                            <JobDetailSection
                                icon={<Check size={18} />}
                                kicker="BẠN SẼ PHÙ HỢP NẾU"
                                title="Yêu cầu công việc"
                            >
                                <DetailList items={job.requirements} />
                            </JobDetailSection>

                            <JobDetailSection
                                icon={<Sparkles size={18} />}
                                kicker="ĐIỀU BẠN NHẬN ĐƯỢC"
                                title="Quyền lợi"
                            >
                                <DetailList items={job.benefits} />
                            </JobDetailSection>
                        </div>

                        <aside className={styles.detailAside}>
                            <section className={styles.applyCard}>
                                <span className={styles.sectionKicker}>
                                    CƠ HỘI CỦA BẠN
                                </span>
                                <h2>
                                    {job.salary}
                                </h2>

                                <div className={styles.applyFacts}>
                                    <div>
                                        <Wallet size={17} />
                                        <span>
                                            Mức lương
                                            <strong>
                                                {job.salary}
                                            </strong>
                                        </span>
                                    </div>
                                    <div>
                                        <CalendarDays size={17} />
                                        <span>
                                            Hạn nộp
                                            <strong>
                                                {deadline ? new Date(deadline + "T00:00:00").toLocaleDateString("vi-VN") : job.deadline || "—"}
                                            </strong>
                                        </span>
                                    </div>
                                    <div>
                                        <BriefcaseBusiness size={17} />
                                        <span>
                                            Hồ sơ quan tâm
                                            <strong>
                                                {job.applicants === undefined ? "Chưa có dữ liệu" : `${job.applicants} ứng viên`}
                                            </strong>
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    className={styles.applyButton} disabled={job.status !== "Đang mở"}
                                    onClick={openApplication}
                                >
                                    {publicView && !isCandidate ? "Đăng nhập để ứng tuyển" : "Ứng tuyển ngay"}
                                    <ArrowUpRight size={17} />
                                </Button>
                                <p className={styles.applyHint}>
                                    Mỗi vị trí chỉ nhận một hồ sơ từ bạn.
                                </p>
                            </section>

                            <section className={styles.companyCard}>
                                <span className={styles.sectionKicker}>
                                    NHÀ TUYỂN DỤNG
                                </span>
                                <div className={styles.companyCardBrand}>
                                    <div className={styles.companyMark}>
                                        {job.initials}
                                    </div>
                                    <div>
                                        <strong>
                                            {job.company}
                                        </strong>
                                        <span>
                                            Công ty công nghệ
                                        </span>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className={styles.companyLink}
                                    onClick={() => navigate({
                                        ...(publicView ? PUBLIC_JOB_RESULTS : { pathname: ROUTES.CANDIDATE.JOBS }),
                                        search: new URLSearchParams({ q: job.company }).toString(),
                                    })}
                                >
                                    Xem việc làm của công ty
                                    <ArrowUpRight size={15} />
                                </Button>
                            </section>
                        </aside>
                    </div>
                )}
            </JobsPreviewLayout>

            <Modal
                isOpen={showApplyNote}
                onClose={handleCloseApplyPreview}
                title="Nộp CV ứng tuyển"
            >
                <div className={styles.previewApplyForm}>
                    <p>
                        Chọn CV PDF tối đa 5 MB cho vị trí {job?.title}.
                    </p>

                    <FileUpload
                        label="Chọn tệp CV"
                        extensions={[".pdf"]} disabled={sending} maxSizeBytes={5 * 1024 * 1024}
                        onSelect={handleCvChange}
                        onInvalid={handleCvChange}
                    />

                    {selectedCv && (
                        <div className={styles.selectedFile}>
                            <FileLabel />
                            <span>
                                <strong>
                                    {selectedCv.file.name}
                                </strong>
                                <small>
                                    {(selectedCv.file.size / 1024 / 1024).toFixed(2)}
                                    {" MB"}
                                </small>
                            </span>
                        </div>
                    )}

                    {applyError && (
                        <div className={styles.applyError} role="alert">
                            {applyError}
                            {selectedCv?.key && (
                                <Link to={ROUTES.CANDIDATE.APPLICATIONS}>Xem hồ sơ đã nộp</Link>
                            )}
                        </div>
                    )}

                    <div className={styles.applyModalFooter}>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseApplyPreview}
                            disabled={sending}
                        >
                            Đóng
                        </Button>
                        <Button
                            type="button"
                            onClick={apply} loading={sending} disabled={!selectedCv}
                        >
                            {selectedCv?.key ? "Thử nộp lại" : "Xác nhận nộp hồ sơ"}
                        </Button>
                    </div>

                    <p className={styles.applyApiNote}>
                        <ShieldCheck size={15} />
                        Khi xác nhận, bạn chia sẻ CV và báo cáo Git với bên tuyển dụng cho vị trí này.
                    </p>
                </div>
            </Modal>
        </>
    );
}

interface JobDetailSectionProps {
    icon: ReactNode;
    kicker: string;
    title: string;
    children: ReactNode;
}

function JobDetailSection({
    icon,
    kicker,
    title,
    children,
}: JobDetailSectionProps) {
    return (
        <section className={styles.detailSection}>
            <div className={styles.detailSectionTitle}>
                <span className={styles.sectionIcon}>
                    {icon}
                </span>
                <div>
                    <span className={styles.sectionKicker}>
                        {kicker}
                    </span>
                    <h2>
                        {title}
                    </h2>
                </div>
            </div>
            {children}
        </section>
    );
}

interface DetailListProps {
    items: string[];
}

function DetailList({ items }: DetailListProps) {
    return (
        <ul className={styles.detailList}>
            {items.map((item) => (
                <li key={item}>
                    <span>
                        <Check size={14} />
                    </span>
                    {item}
                </li>
            ))}
        </ul>
    );
}

function FileLabel() {
    return (
        <span className={styles.fileBadge}>
            CV
        </span>
    );
}

export default JobDetail;
