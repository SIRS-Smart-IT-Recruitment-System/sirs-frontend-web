import { useState } from "react";
import {
    Bookmark,
    BriefcaseBusiness,
    Search,
    Sparkles,
} from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import Button from "../../../components/common/button/Button";
import Dropdown from "../../../components/common/dropdown/Dropdown";
import { Spinner } from "../../../components/common";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { useCandidateJobRecommendations } from "../../../features/candidate/jobs/job-search/useCandidateJobRecommendations";
import type { CandidateAccount } from "../../../layouts/templates/main-layout/useCandidateAccount";
import JobCard from "../../../features/candidate/jobs/job-card/JobCard";
import JobSearchFilters from "../../../features/candidate/jobs/job-search-filters/JobSearchFilters";
import type { JobFilters } from "../../../features/candidate/jobs/job-search-filters/JobSearchFilters";
import JobEmptyState from "../../../components/shared/jobs/job-empty-state/JobEmptyState";
import { jobService } from "../../../services/jobService";
import styles from "./JobSearchPage.module.css";

const views = [
    {
        id: "",
        label: "Tất cả việc làm",
        icon: BriefcaseBusiness,
    },
    {
        id: "suggested",
        label: "Gợi ý",
        icon: Sparkles,
    },
    {
        id: "saved",
        label: "Đã lưu",
        icon: Bookmark,
    },
];
const emptyFilters: JobFilters = {
    q: "",
    location: "",
    level: "",
    workType: "",
    minSalary: "",
};
const filterNames = Object.keys(emptyFilters) as (keyof JobFilters)[];

function normalizeSearch(text: string) {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLocaleLowerCase("vi")
        .replaceAll("đ", "d");
}

function loadSavedJobs(key: string | undefined) {
    try {
        const stored: unknown = key ? JSON.parse(localStorage.getItem(key) ?? "[]") : [];
        return new Set<string>(
            Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : []
        );
    } catch {
        return new Set<string>();
    }
}

function JobSearchPage() {
    const [params, setParams] = useSearchParams();
    const { profile } = useOutletContext<CandidateAccount>();
    const { jobs: openJobs, loading, error, reload } = useJobListings(jobService.listPublicJobs);
    const suggestions = useCandidateJobRecommendations(profile?.candidateId, openJobs);
    const email = localStorage.getItem("accountEmail")?.trim().toLowerCase();
    const storageKey = email ? "sirs-candidate-saved-jobs:" + email : undefined;
    const [savedJobs, setSavedJobs] = useState(() => loadSavedJobs(storageKey));
    const view = views.find(({ id }) => id === params.get("view")) ?? views[0];
    const sort = params.get("sort") === "salary" ? "salary" : "recent";
    const filters = { ...emptyFilters };
    for (const name of filterNames) filters[name] = params.get(name) ?? "";

    const tokens = normalizeSearch(filters.q).split(/\s+/).filter(Boolean);
    const minSalary = Number(filters.minSalary) || 0;
    const jobs = openJobs
        .filter((job) => {
            const description = normalizeSearch(
                [job.title, job.company, job.category, ...(job.technologies ?? [])].join(
                    " "
                )
            );

            return (
                (view.id !== "suggested" || suggestions.has(job.id)) &&
                (view.id !== "saved" || savedJobs.has(job.id)) &&
                tokens.every((word) => description.includes(word)) &&
                (!filters.location || job.location === filters.location) &&
                (!filters.level || job.level === filters.level) &&
                (!filters.workType || job.workType === filters.workType) &&
                job.salaryMax >= minSalary
            );
        })
        .sort((a, b) =>
            sort === "salary"
                ? b.salaryMax - a.salaryMax
                : (a.postedDaysAgo ?? Infinity) - (b.postedDaysAgo ?? Infinity)
        );
    const noSavedJobs = view.id === "saved" && !openJobs.some((job) => savedJobs.has(job.id));

    function updateSearch(values: Record<string, string>) {
        const next = new URLSearchParams(params);
        for (const [name, value] of Object.entries(values)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        setParams(next);
    }

    function toggleSaved(jobId: string) {
        const next = new Set(savedJobs);
        if (next.has(jobId)) next.delete(jobId);
        else next.add(jobId);
        setSavedJobs(next);

        if (storageKey) {
            try {
                localStorage.setItem(storageKey, JSON.stringify([...next]));
            } catch {
                // Keep the current view usable if local storage cannot be written.
            }
        }
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <div>
                    <h1>Tìm việc & đề xuất</h1>
                    <p>
                        Khám phá các vị trí IT, xem gợi ý theo kỹ năng và lưu cơ hội bạn
                        quan tâm.
                    </p>
                </div>
            </header>

            <JobSearchFilters
                key={JSON.stringify(filters)}
                filters={filters}
                jobs={openJobs}
                onApply={(values) => updateSearch({ ...values })}
                onClear={() => updateSearch({ ...emptyFilters })}
            />

            <section
                className={styles.results}
                aria-labelledby="candidate-job-results"
            >
                <div className={styles.toolbar}>
                    <div
                        className={styles.views}
                        role="group"
                        aria-label="Danh sách việc làm"
                    >
                        {views.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={view.id === id}
                                onClick={() => updateSearch({ view: id })}
                            >
                                <Icon
                                    size={16}
                                    aria-hidden="true"
                                />{" "}
                                {label}
                            </button>
                        ))}
                    </div>
                    <div className={styles.sort}>
                        <Dropdown
                            compact
                            aria-label="Sắp xếp"
                            value={sort}
                            onValueChange={(value) => updateSearch({ sort: value === "recent" ? "" : value })}
                            options={[
                                { value: "recent", label: "Mới nhất" },
                                { value: "salary", label: "Lương cao nhất" },
                            ]}
                        />
                    </div>
                </div>

                <h2
                    id="candidate-job-results"
                    className={styles.resultHeading}
                    aria-live="polite"
                >
                    <strong>{jobs.length}</strong>{" "}
                    {view.id === "suggested"
                        ? "việc làm gợi ý"
                        : view.id === "saved"
                          ? "việc làm đã lưu"
                          : "việc làm phù hợp"}
                </h2>

                {loading ? <Spinner label="Đang tải việc làm…" /> : error ? (
                    <JobEmptyState icon={<Search size={25} />} title="Không tải được danh sách việc làm" description="Vui lòng thử tải lại.">
                        <Button type="button" variant="outline" onClick={reload}>Thử lại</Button>
                    </JobEmptyState>
                ) : jobs.length > 0 ? (
                    <div className={styles.grid}>
                        {jobs.map((job) => (
                            <JobCard
                                key={job.id}
                                job={job}
                                saved={savedJobs.has(job.id)}
                                suggestion={
                                    view.id === "suggested"
                                        ? suggestions.get(job.id)
                                        : undefined
                                }
                                onToggleSaved={() => toggleSaved(job.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <JobEmptyState
                        icon={noSavedJobs ? <Bookmark size={25} /> : <Search size={25} />}
                        title={
                            noSavedJobs
                                ? "Bạn chưa lưu việc làm nào"
                                : view.id === "suggested" ? "Chưa có việc làm khớp kỹ năng GitHub" : "Chưa có kết quả phù hợp"
                        }
                        description={
                            noSavedJobs
                                ? "Dùng biểu tượng lưu tin để xem lại những vị trí bạn quan tâm."
                                : view.id === "suggested"
                                    ? "Cập nhật hồ sơ GitHub hoặc thử bỏ bớt bộ lọc."
                                    : "Thử bỏ bớt bộ lọc hoặc thay đổi từ khóa tìm kiếm."
                        }
                    >
                        {noSavedJobs ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => updateSearch({ ...emptyFilters, view: "" })}
                            >
                                Xem tất cả việc làm
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => updateSearch({ ...emptyFilters })}
                            >
                                Xóa bộ lọc
                            </Button>
                        )}
                    </JobEmptyState>
                )}
            </section>
        </div>
    );
}

export default JobSearchPage;
