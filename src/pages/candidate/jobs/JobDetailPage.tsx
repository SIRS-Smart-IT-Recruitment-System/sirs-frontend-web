import { useState } from "react";
import type { ReactNode } from "react";
import { generatePath, useLocation, useNavigate, useParams } from "react-router-dom";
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

import Button from "../../../components/common/button/Button";
import FileUpload from "../../../components/common/file-upload/FileUpload";
import Modal from "../../../components/common/modal/Modal";
import JobsPreviewLayout from "../../../features/jobs/shared/jobs-preview-layout/JobsPreviewLayout";
import JobEmptyState from "../../../features/jobs/shared/job-empty-state/JobEmptyState";
import { JOB_PREVIEW_ITEMS } from "../../../constants/jobPreviewData";
import { ROLE } from "../../../constants/role";
import { ROUTES } from "../../../routers/routePaths";
import { jobService } from "../../../services/jobService";

import styles from "./JobDetailPage.module.css";

function JobDetailPage({ publicView = false }: { publicView?: boolean }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { state } = useLocation();
    const [showApplyNote, setShowApplyNote] = useState(false);
    const [selectedCv, setSelectedCv] = useState<File | null>(null);
    const [applyInfo, setApplyInfo] = useState("");
    const [shareInfo, setShareInfo] = useState("");
    const jobs = publicView ? JOB_PREVIEW_ITEMS : jobService.getCandidateJobs();
    const job = jobs.find((item) => item.id === id);
    const search = typeof state?.candidateJobSearch === "string" && state.candidateJobSearch.startsWith("?")
        ? state.candidateJobSearch : "";
    const backPath = publicView ? ROUTES.PUBLIC_JOBS : ROUTES.CANDIDATE.JOBS + search;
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
        if (!JOB_PREVIEW_ITEMS.some((item) => item.id === job.id)) {
            setShareInfo("Tin này chưa có liên kết công khai để chia sẻ.");
            return;
        }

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
        setShowApplyNote(false);
        setSelectedCv(null);
        setApplyInfo("");
    };

    const handlePreviewApplication = () => {
        if (!selectedCv) {
            setApplyInfo("Chọn tệp CV để xem trước bước nộp hồ sơ.");
            return;
        }

        setApplyInfo(
            `Đã chọn “${selectedCv.name}” cho bản xem trước. Hồ sơ chưa được gửi vì chưa có API ứng tuyển.`
        );
    };

    const handleCvChange = (file: File) => {
        setSelectedCv(file);
        setApplyInfo("");
    };

    return (
        <>
            <JobsPreviewLayout
                className={publicView ? styles.publicDetail : undefined}
                showPreviewNotice={Boolean(job?.id.startsWith("preview-"))}
            >
                <button
                    type="button"
                    className={styles.backLink}
                    onClick={() => navigate(backPath)}
                >
                    <ArrowLeft size={17} />
                    Quay lại danh sách việc làm
                </button>

                {!job ? (
                    <JobEmptyState
                        icon={<BriefcaseBusiness size={25} />}
                        title="Không tìm thấy tin tuyển dụng"
                        description="Tin này hiện không có trong danh sách việc làm."
                    >
                        <Button
                            type="button"
                            onClick={() => navigate(backPath)}
                        >
                            Mở danh sách việc làm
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
                                <p className={styles.salaryCaption}>
                                    mức lương minh họa
                                </p>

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
                                                {job.deadline}
                                            </strong>
                                        </span>
                                    </div>
                                    <div>
                                        <BriefcaseBusiness size={17} />
                                        <span>
                                            Hồ sơ quan tâm
                                            <strong>
                                                {job.applicants} ứng viên
                                            </strong>
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    className={styles.applyButton}
                                    onClick={openApplication}
                                >
                                    {publicView && !isCandidate ? "Đăng nhập để ứng tuyển" : "Ứng tuyển ngay"}
                                    <ArrowUpRight size={17} />
                                </Button>
                                <p className={styles.applyHint}>
                                    Đây là bản xem trước, hồ sơ chưa được gửi.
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
                                            Công ty công nghệ · minh họa
                                        </span>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className={styles.companyLink}
                                    onClick={() => navigate({
                                        pathname: publicView ? ROUTES.PUBLIC_JOBS : ROUTES.CANDIDATE.JOBS,
                                        search: new URLSearchParams({ q: job.company }).toString(),
                                        hash: publicView ? "#ket-qua" : undefined,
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
                        Chọn tệp CV để xem trước bước nộp hồ sơ. Tệp chỉ được
                        chọn trong trình duyệt, không tải lên máy chủ.
                    </p>

                    <FileUpload
                        label="Chọn tệp CV"
                        extensions={[".pdf", ".doc", ".docx"]}
                        onSelect={handleCvChange}
                    />

                    {selectedCv && (
                        <div className={styles.selectedFile}>
                            <FileLabel />
                            <span>
                                <strong>
                                    {selectedCv.name}
                                </strong>
                                <small>
                                    {(selectedCv.size / 1024 / 1024).toFixed(2)}
                                    {" MB · Chưa tải lên"}
                                </small>
                            </span>
                        </div>
                    )}

                    {applyInfo && (
                        <div className={styles.inlineNotice} role="status">
                            {applyInfo}
                        </div>
                    )}

                    <div className={styles.applyModalFooter}>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseApplyPreview}
                        >
                            Đóng
                        </Button>
                        <Button
                            type="button"
                            onClick={handlePreviewApplication}
                        >
                            Xem trước nộp hồ sơ
                        </Button>
                    </div>

                    <p className={styles.applyApiNote}>
                        <ShieldCheck size={15} />
                        Chưa có API nộp hồ sơ trong tài liệu hiện tại. Nút này
                        không gửi CV.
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

export default JobDetailPage;
