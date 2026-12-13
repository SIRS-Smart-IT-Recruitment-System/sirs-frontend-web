import { Fragment } from "react";
import { BrainCircuit, GitFork, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../../routers/routePaths";
import type { JobPreview } from "../../../../types/jobTypes";
import JobCatalogCard from "./JobCatalogCard";
import JobCatalogPagination from "./JobCatalogPagination";
import styles from "./JobCatalogResults.module.css";

interface JobCatalogResultsProps {
    visibleJobs: readonly JobPreview[];
    resultCount: number;
    sortOptions: readonly {
        id: string;
        label: string;
        disabled?: boolean;
    }[];
    selectedSort: string;
    saved: ReadonlySet<string>;
    page: number;
    totalPages: number;
    candidate?: { search: string; recommendations: ReadonlyMap<string, string> };
    onSortChange: (sort: string) => void;
    onToggleSaved: (jobId: string) => void;
    onPageChange: (page: number) => void;
    onClear: () => void;
}

function JobCatalogResults({
    visibleJobs,
    resultCount,
    sortOptions,
    selectedSort,
    saved,
    page,
    totalPages,
    candidate,
    onSortChange,
    onToggleSaved,
    onPageChange,
    onClear,
}: JobCatalogResultsProps) {
    return (
        <section
            id="ket-qua"
            className={styles.results}
            aria-labelledby="job-results-title"
        >
            <div className={styles.resultsHeader}>
                <h2
                    id="job-results-title"
                    aria-live="polite"
                >
                    Tìm thấy <strong>{resultCount}</strong> việc làm phù hợp
                </h2>
                <div
                    className={styles.sort}
                    role="group"
                    aria-label="Sắp xếp việc làm"
                >
                    {sortOptions.map(({ id, label, disabled }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={id === selectedSort}
                            disabled={disabled}
                            onClick={() => onSortChange(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>
            {visibleJobs.length ? (
                visibleJobs.map((job, index) => (
                    <Fragment key={job.id}>
                        <JobCatalogCard
                            job={job}
                            saved={saved.has(job.id)}
                            onSave={() => onToggleSaved(job.id)}
                            candidateDashboardSearch={candidate?.search}
                            suggestion={candidate?.recommendations.get(job.id)}
                        />
                        {!candidate && page === 1 &&
                            index === 1 &&
                            visibleJobs.length > 2 && (
                                <aside className={styles.banner}>
                                    <div>
                                        <h2>
                                            Biến kỹ năng GitHub thành lợi thế
                                            ứng tuyển
                                        </h2>
                                        <p>
                                            Tạo hồ sơ, bổ sung CV và kết nối
                                            GitHub để bắt đầu đánh giá năng lực
                                            lập trình.
                                        </p>
                                        <Link to={ROUTES.REGISTER}>
                                            <GitFork size={17} /> Bắt đầu tạo hồ
                                            sơ
                                        </Link>
                                    </div>
                                    <BrainCircuit
                                        size={132}
                                        aria-hidden="true"
                                    />
                                </aside>
                            )}
                    </Fragment>
                ))
            ) : (
                <div className={styles.empty}>
                    <Search
                        size={30}
                        aria-hidden="true"
                    />
                    <h3>Chưa tìm thấy việc làm phù hợp</h3>
                    <p>Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>
                    <button
                        type="button"
                        onClick={onClear}
                    >
                        Xóa bộ lọc
                    </button>
                </div>
            )}
            <JobCatalogPagination
                className={styles.pagination}
                currentPage={page}
                totalPages={totalPages}
                onPageChange={onPageChange}
            />
        </section>
    );
}

export default JobCatalogResults;
