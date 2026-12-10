import { Button, Spinner } from "../../../common";
import type { JobPreview } from "../../../../types/jobTypes";
import { normalizeJobSearch } from "../normalizeJobSearch";
import type { useJobListings } from "../useJobListings";
import JobCatalogFilters from "./JobCatalogFilters";
import type { JobCatalogFilterGroup } from "./JobCatalogFilters";
import JobCatalogResults from "./JobCatalogResults";
import { jobCatalogSalaryOptions, scrollToJobResults } from "./useJobCatalogSearch";
import type { useJobCatalogSearch } from "./useJobCatalogSearch";
import styles from "./JobCatalog.module.css";

const pageSize = 4;
const sortOptions = [
    {
        id: "recent",
        label: "Mới nhất",
        compare: (a: JobPreview, b: JobPreview) =>
            (a.postedDaysAgo ?? Infinity) - (b.postedDaysAgo ?? Infinity),
    },
    {
        id: "salary",
        label: "Lương cao nhất",
        compare: (a: JobPreview, b: JobPreview) => b.salaryMax - a.salaryMax,
    },
    {
        id: "popular",
        label: "Quan tâm nhiều",
        compare: (a: JobPreview, b: JobPreview) => (b.applicants ?? 0) - (a.applicants ?? 0),
    },
];

interface JobCatalogProps {
    listings: ReturnType<typeof useJobListings>;
    query: ReturnType<typeof useJobCatalogSearch>;
    saved: ReadonlySet<string>;
    onToggleSaved: (id: string) => void;
    recommendations?: ReadonlyMap<string, string>;
    className?: string;
}

export default function JobCatalog({
    listings: { jobs, loading, error, reload },
    query: { params, search, setParams, update },
    saved,
    onToggleSaved,
    recommendations,
    className,
}: JobCatalogProps) {
    const isCandidate = recommendations !== undefined;
    const haveApplicantCounts = jobs.some((job) => job.applicants !== undefined);
    const availableSorts = sortOptions.map((option) => ({
        ...option,
        disabled: option.id === "popular" && !haveApplicantCounts,
    }));
    const keyword = params.get("q") ?? "";
    const location = params.get("location") ?? "";
    const level = params.get("level") ?? "";
    const salary = params.get("min") ?? "";
    const work = params.getAll("work");
    const tech = params.getAll("tech");
    const perks = params.getAll("benefit");
    const sort = availableSorts.find(({ id, disabled }) => !disabled && id === params.get("sort")) ?? availableSorts[0];
    const savedOnly = params.get("saved") === "1";
    const suggestedOnly = isCandidate && params.get("suggested") === "1";
    const searchTokens = normalizeJobSearch(keyword.trim()).split(/\s+/).filter(Boolean);

    const filtered = jobs
        .filter((job) => {
            const terms = normalizeJobSearch(
                [job.title, job.company, job.category, job.location, ...(job.technologies ?? [])].join(" ")
            );
            return (
                searchTokens.every((token) => terms.includes(token)) &&
                (!location || job.location === location) &&
                (!level || job.level === level) &&
                job.salaryMax >= (Number(salary) || 0) &&
                (!work.length || work.includes(job.workType)) &&
                (!tech.length || tech.some((item) => job.technologies?.includes(item))) &&
                perks.every((perk) => job.benefits.includes(perk)) &&
                (!savedOnly || saved.has(job.id)) &&
                (!suggestedOnly || recommendations.has(job.id))
            );
        })
        .sort(sort.compare);

    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const page = Math.min(pages, Math.max(1, Math.trunc(Number(params.get("page"))) || 1));
    const visibleJobs = filtered.slice((page - 1) * pageSize, page * pageSize);

    function toggleFilter(name: JobCatalogFilterGroup, value: string) {
        const next = new URLSearchParams(params);
        next.delete("page");
        if (next.getAll(name).includes(value)) next.delete(name, value);
        else next.append(name, value);
        setParams(next);
    }

    function clearFilters() {
        setParams(new URLSearchParams());
    }

    function changePage(nextPage: number) {
        const next = new URLSearchParams(params);
        if (nextPage === 1) next.delete("page");
        else next.set("page", String(nextPage));
        setParams(next);
        scrollToJobResults();
    }

    return (
        <div className={className ? `${styles.columns} ${className}` : styles.columns}>
            <JobCatalogFilters
                jobs={jobs}
                salaryOptions={jobCatalogSalaryOptions}
                selected={{ work, tech, perks, salary, savedOnly }}
                savedCount={jobs.filter((job) => saved.has(job.id)).length}
                suggestions={isCandidate ? {
                    selected: suggestedOnly,
                    count: recommendations.size,
                    onToggle: () => update({ suggested: suggestedOnly ? "" : "1" }),
                } : undefined}
                onToggleFilter={toggleFilter}
                onSalaryChange={(value) => update({ min: value })}
                onToggleSavedOnly={() => update({ saved: savedOnly ? "" : "1" })}
                onClear={clearFilters}
            />

            {loading ? <Spinner label="Đang tải việc làm…" /> : error ? (
                <div role="alert">
                    <p>Không tải được danh sách việc làm.</p>
                    <Button type="button" variant="outline" onClick={reload}>Thử lại</Button>
                </div>
            ) : (
                <JobCatalogResults
                    visibleJobs={visibleJobs}
                    resultCount={filtered.length}
                    sortOptions={availableSorts}
                    selectedSort={sort.id}
                    saved={saved}
                    page={page}
                    totalPages={pages}
                    candidate={isCandidate ? { search, recommendations } : undefined}
                    onSortChange={(id) => update({ sort: id })}
                    onToggleSaved={onToggleSaved}
                    onPageChange={changePage}
                    onClear={clearFilters}
                />
            )}
        </div>
    );
}
