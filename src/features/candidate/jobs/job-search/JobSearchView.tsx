/**
 * features/candidate/jobs/job-search/JobSearchView.tsx
 * Giao diện (pure UI) cho trang Tìm kiếm việc làm:
 *   - Thanh tìm kiếm + bộ lọc (địa điểm, hình thức, kinh nghiệm, ngành nghề)
 *   - Danh sách thẻ việc làm + phân trang
 */
import {
    BriefcaseBusiness,
    Building2,
    CalendarClock,
    DollarSign,
    Info,
    MapPin,
    RotateCcw,
    Search,
    ArrowRight,
} from "lucide-react";
import { Badge, Button, Dropdown, Input, Pagination, Spinner } from "../../../../components/common";
import { formatDateVi } from "../../../admin/adminFormatters";
import type { JobItem } from "../../../../types/jobTypes";
import styles from "./JobSearchView.module.css";

const LOCATION_OPTIONS = [
    { label: "Tất cả địa điểm", value: "ALL" },
    { label: "Hà Nội", value: "Hà Nội" },
    { label: "TP.HCM", value: "TP.HCM" },
    { label: "Đà Nẵng", value: "Đà Nẵng" },
    { label: "Remote", value: "Remote" },
];

const JOB_TYPE_OPTIONS = [
    { label: "Tất cả hình thức", value: "ALL" },
    { label: "Toàn thời gian", value: "FULL_TIME" },
    { label: "Bán thời gian", value: "PART_TIME" },
    { label: "Remote", value: "REMOTE" },
    { label: "Thực tập", value: "INTERNSHIP" },
];

const EXPERIENCE_OPTIONS = [
    { label: "Tất cả kinh nghiệm", value: "ALL" },
    { label: "Fresher", value: "Fresher" },
    { label: "Junior", value: "Junior" },
    { label: "Middle", value: "Middle" },
    { label: "Senior", value: "Senior" },
];

const CATEGORY_OPTIONS = [
    { label: "Tất cả lĩnh vực", value: "ALL" },
    { label: "Frontend Development", value: "Frontend Development" },
    { label: "Backend Development", value: "Backend Development" },
    { label: "Fullstack Development", value: "Fullstack Development" },
    { label: "AI & Data Science", value: "AI & Data Science" },
];

function getJobTypeLabel(jobType?: string): string {
    const map: Record<string, string> = {
        FULL_TIME: "Toàn thời gian",
        PART_TIME: "Bán thời gian",
        REMOTE: "Remote",
        INTERNSHIP: "Thực tập",
    };
    return jobType ? map[jobType.toUpperCase()] ?? jobType : "Toàn thời gian";
}

export interface JobSearchViewProps {
    jobs: JobItem[];
    keyword: string;
    location: string;
    category: string;
    jobType: string;
    experienceLevel: string;
    page: number;
    totalPages: number;
    total: number;
    isLoading: boolean;
    isMockData: boolean;
    error: string;
    onKeywordChange: (value: string) => void;
    onLocationChange: (value: string) => void;
    onCategoryChange: (value: string) => void;
    onJobTypeChange: (value: string) => void;
    onExperienceChange: (value: string) => void;
    onResetFilters: () => void;
    onPageChange: (page: number) => void;
    onSelectJob: (jobId: string) => void;
}

export default function JobSearchView({
    jobs,
    keyword,
    location,
    category,
    jobType,
    experienceLevel,
    page,
    totalPages,
    total,
    isLoading,
    isMockData,
    error,
    onKeywordChange,
    onLocationChange,
    onCategoryChange,
    onJobTypeChange,
    onExperienceChange,
    onResetFilters,
    onPageChange,
    onSelectJob,
}: JobSearchViewProps) {
    const hasActiveFilters =
        Boolean(keyword.trim()) ||
        location !== "ALL" ||
        category !== "ALL" ||
        jobType !== "ALL" ||
        experienceLevel !== "ALL";

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>TÌM KIẾM VIỆC LÀM</h1>
                    <p className={styles.subtitle}>
                        Khám phá cơ hội việc làm công nghệ phù hợp với kỹ năng và hồ sơ GitHub của bạn.
                    </p>
                </div>
                <div className={styles.totalPill}>
                    <BriefcaseBusiness size={16} />
                    <span>{total} việc làm đang mở</span>
                </div>
            </div>

            {isMockData && (
                <div className={styles.mockNotice} role="status">
                    <Info size={16} />
                    <span>
                        Đang hiển thị dữ liệu mô phỏng (chế độ dev) do API{" "}
                        <code>GET /api/v1/jobs</code> chưa phản hồi.
                    </span>
                </div>
            )}

            {/* Thanh tìm kiếm & bộ lọc */}
            <section className={styles.filterCard} aria-label="Bộ lọc tìm kiếm việc làm">
                <div className={styles.searchRow}>
                    <div className={styles.searchInputWrap}>
                        <Input
                            placeholder="Tìm theo vị trí, tên công ty hoặc kỹ năng (VD: React, Java, AI)..."
                            leftIcon={<Search size={17} />}
                            value={keyword}
                            onChange={(e) => onKeywordChange(e.target.value)}
                        />
                    </div>
                    {hasActiveFilters && (
                        <Button variant="outline" onClick={onResetFilters}>
                            <RotateCcw size={15} />
                            Đặt lại bộ lọc
                        </Button>
                    )}
                </div>

                <div className={styles.filterGrid}>
                    <Dropdown
                        label="Địa điểm"
                        value={location}
                        onValueChange={(value) => onLocationChange(value || "ALL")}
                        options={LOCATION_OPTIONS}
                    />
                    <Dropdown
                        label="Lĩnh vực"
                        value={category}
                        onValueChange={(value) => onCategoryChange(value || "ALL")}
                        options={CATEGORY_OPTIONS}
                    />
                    <Dropdown
                        label="Hình thức làm việc"
                        value={jobType}
                        onValueChange={(value) => onJobTypeChange(value || "ALL")}
                        options={JOB_TYPE_OPTIONS}
                    />
                    <Dropdown
                        label="Cấp bậc / Kinh nghiệm"
                        value={experienceLevel}
                        onValueChange={(value) => onExperienceChange(value || "ALL")}
                        options={EXPERIENCE_OPTIONS}
                    />
                </div>
            </section>

            {/* Danh sách việc làm */}
            {isLoading ? (
                <div className={styles.centerBox}>
                    <Spinner size="lg" label="Đang tải danh sách việc làm..." />
                </div>
            ) : error ? (
                <div className={styles.emptyCard}>
                    <p className={styles.errorText}>{error}</p>
                </div>
            ) : jobs.length === 0 ? (
                <div className={styles.emptyCard}>
                    <BriefcaseBusiness size={38} color="#94A3B8" />
                    <p>Không tìm thấy việc làm nào phù hợp với tiêu chí lọc.</p>
                    {hasActiveFilters && (
                        <Button variant="outline" onClick={onResetFilters}>
                            Xóa bộ lọc
                        </Button>
                    )}
                </div>
            ) : (
                <>
                    <div className={styles.jobGrid}>
                        {jobs.map((job) => (
                            <article
                                key={job.jobId}
                                className={styles.jobCard}
                                onClick={() => onSelectJob(job.jobId)}
                            >
                                <div className={styles.jobCardTop}>
                                    <div className={styles.companyAvatar}>
                                        <Building2 size={20} />
                                    </div>
                                    <div className={styles.jobHeadInfo}>
                                        <h2 className={styles.jobTitle}>{job.title}</h2>
                                        <p className={styles.companyName}>{job.companyName}</p>
                                    </div>
                                </div>

                                <div className={styles.metaRow}>
                                    <span className={styles.metaItem}>
                                        <DollarSign size={14} />
                                        {job.salaryRange}
                                    </span>
                                    <span className={styles.metaItem}>
                                        <MapPin size={14} />
                                        {job.location}
                                    </span>
                                    <span className={styles.metaItem}>
                                        <CalendarClock size={14} />
                                        Hạn: {job.deadline ? formatDateVi(job.deadline) : "Không giới hạn"}
                                    </span>
                                </div>

                                <div className={styles.tagRow}>
                                    <Badge variant="info" size="sm">
                                        {getJobTypeLabel(job.jobType)}
                                    </Badge>
                                    {job.experienceLevel && (
                                        <Badge variant="default" size="sm">
                                            {job.experienceLevel}
                                        </Badge>
                                    )}
                                    {job.skills.slice(0, 3).map((skill) => (
                                        <span key={skill} className={styles.skillTag}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>

                                <div className={styles.jobCardFooter}>
                                    <span className={styles.categoryLabel}>{job.category}</span>
                                    <button
                                        type="button"
                                        className={styles.detailLink}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onSelectJob(job.jobId);
                                        }}
                                    >
                                        Xem chi tiết
                                        <ArrowRight size={14} />
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className={styles.paginationBar}>
                        <span>
                            Hiển thị {jobs.length} / {total} việc làm
                        </span>
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                        />
                    </div>
                </>
            )}
        </div>
    );
}
