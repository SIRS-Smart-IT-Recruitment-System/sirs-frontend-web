import { ArrowRight, Bookmark } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Button, Spinner } from "../../../components/common";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import JobCard from "../../../features/candidate/jobs/job-card/JobCard";
import { useCandidateSavedJobs } from "../../../features/candidate/jobs/job-search/useCandidateSavedJobs";
import { ROUTES } from "../../../routers/routePaths";
import { jobService } from "../../../services/jobService";
import styles from "./CandidateSavedJobsPage.module.css";

const legacyFilters = {
    q: "q",
    location: "location",
    level: "level",
    workType: "work",
    minSalary: "min",
    sort: "sort",
};

function SavedJobList({ saved, onRemove }: {
    saved: ReadonlySet<string>;
    onRemove: (id: string) => void;
}) {
    const { jobs, loading, error, reload } = useJobListings(jobService.listPublicJobs);

    if (loading) {
        return <Spinner label="Đang tải việc làm đã lưu…" />;
    }

    if (error) {
        return (
            <div className={styles.message} role="alert">
                <p>Không tải được danh sách việc làm đã lưu.</p>
                <Button type="button" variant="outline" onClick={reload}>Thử lại</Button>
            </div>
        );
    }

    const available = jobs
        .filter((job) => saved.has(job.id))
        .sort((first, second) => (first.postedDaysAgo ?? Infinity) - (second.postedDaysAgo ?? Infinity));
    if (!available.length) {
        return (
            <div className={styles.message} role="status">
                <Bookmark size={24} aria-hidden="true" />
                <p>Chưa có tin đã lưu đang mở tuyển.</p>
            </div>
        );
    }

    return (
        <>
            <p className={styles.count} role="status">{available.length} việc làm đang mở</p>
            <div className={styles.grid}>
                {available.map((job) => (
                    <JobCard key={job.id} job={job} onRemove={() => onRemove(job.id)} />
                ))}
            </div>
        </>
    );
}

export default function CandidateSavedJobsPage() {
    const [params] = useSearchParams();
    const { saved, toggleSaved } = useCandidateSavedJobs();
    const search = new URLSearchParams();
    for (const [legacy, current] of Object.entries(legacyFilters)) {
        const value = params.get(legacy);
        if (value) search.set(current, value);
    }

    const view = params.get("view");
    if (view === "suggested" || search.size > 0) {
        if (view === "suggested") search.set("suggested", "1");
        if (view === "saved") search.set("saved", "1");
        return (
            <Navigate
                to={{
                    pathname: ROUTES.CANDIDATE.DASHBOARD,
                    search: search.toString(),
                    hash: "#ket-qua",
                }}
                replace
            />
        );
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <h1>Việc làm của tôi</h1>
                <Link className={styles.findJobs} to={ROUTES.CANDIDATE.DASHBOARD}>
                    Tìm việc ở Tổng quan <ArrowRight size={17} aria-hidden="true" />
                </Link>
            </header>
            <section className={styles.list} aria-labelledby="saved-jobs-heading">
                <h2 id="saved-jobs-heading">Việc làm đã lưu</h2>
                {saved.size > 0 ? (
                    <SavedJobList saved={saved} onRemove={toggleSaved} />
                ) : (
                    <div className={styles.message} role="status">
                        <Bookmark size={24} aria-hidden="true" />
                        <p>Bạn chưa lưu việc làm nào.</p>
                        <p className={styles.hint}>Lưu tin từ Tổng quan để xem lại ở đây.</p>
                    </div>
                )}
            </section>
        </div>
    );
}
