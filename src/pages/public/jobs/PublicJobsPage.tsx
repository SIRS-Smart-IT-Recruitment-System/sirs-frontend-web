import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Spinner } from "../../../components/common";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { jobService } from "../../../services/jobService";
import PublicJobFilters from "../../../features/public/jobs/public-job-filters/PublicJobFilters";
import type { PublicJobFilterGroup } from "../../../features/public/jobs/public-job-filters/PublicJobFilters";
import PublicJobResults from "../../../features/public/jobs/public-job-results/PublicJobResults";
import PublicJobSearch from "../../../features/public/jobs/public-job-search/PublicJobSearch";
import type { PublicJobSearchValues } from "../../../features/public/jobs/public-job-search/PublicJobSearch";
import PublicJobStats from "../../../features/public/jobs/public-job-stats/PublicJobStats";
import type { JobPreview } from "../../../types/jobTypes";
import styles from "./PublicJobsPage.module.css";

const salaryOptions = [20, 40, 60, 90];
const pageSize = 4;
const savedKey = "sirs-public-saved-jobs";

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

function normalize(text: string) {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLocaleLowerCase("vi")
        .replaceAll("đ", "d");
}

function loadSavedJobs() {
    try {
        const stored: unknown = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
        return new Set<string>(
            Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : []
        );
    } catch {
        return new Set<string>();
    }
}

function PublicJobsPage() {
    const { search, hash } = useLocation();
    const navigate = useNavigate();
    const params = new URLSearchParams(search);
    const [saved, setSaved] = useState(loadSavedJobs);
    const { jobs, loading, error, reload } = useJobListings(jobService.listPublicJobs);
    const locations = [...new Set(jobs.map((job) => job.location).filter(Boolean))].sort();
    const levels = [...new Set(jobs.map((job) => job.level).filter(Boolean))].sort();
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
    const searchTokens = normalize(keyword.trim()).split(/\s+/).filter(Boolean);

    const filtered = jobs
        .filter((job) => {
            const terms = normalize(
                [
                    job.title,
                    job.company,
                    job.category,
                    job.location,
                    ...(job.technologies ?? []),
                ].join(" ")
            );
            return (
                searchTokens.every((token) => terms.includes(token)) &&
                (!location || job.location === location) &&
                (!level || job.level === level) &&
                job.salaryMax >= (Number(salary) || 0) &&
                (!work.length || work.includes(job.workType)) &&
                (!tech.length || tech.some((item) => job.technologies?.includes(item))) &&
                perks.every((perk) => job.benefits.includes(perk)) &&
                (!savedOnly || saved.has(job.id))
            );
        })
        .sort(sort.compare);

    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const page = Math.min(pages, Math.max(1, Math.trunc(Number(params.get("page"))) || 1));
    const visibleJobs = filtered.slice((page - 1) * pageSize, page * pageSize);

    function setParams(next: URLSearchParams) {
        navigate({ search: next.toString(), hash });
    }

    function update(filters: Record<string, string>) {
        const next = new URLSearchParams(params);
        next.delete("page");
        for (const [name, value] of Object.entries(filters)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        setParams(next);
    }

    function toggleFilter(name: PublicJobFilterGroup, value: string) {
        const next = new URLSearchParams(params);
        next.delete("page");
        if (next.getAll(name).includes(value)) next.delete(name, value);
        else next.append(name, value);
        setParams(next);
    }

    function submitSearch(values: PublicJobSearchValues) {
        update({ ...values });
        document.getElementById("ket-qua")?.scrollIntoView();
    }

    function clearFilters() {
        setParams(new URLSearchParams());
    }

    function toggleSaved(id: string) {
        const next = new Set(saved);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSaved(next);
        try {
            localStorage.setItem(savedKey, JSON.stringify([...next]));
        } catch {
            // The filter remains usable for the current page when storage is unavailable.
        }
    }

    function changePage(nextPage: number) {
        const next = new URLSearchParams(params);
        if (nextPage === 1) next.delete("page");
        else next.set("page", String(nextPage));
        setParams(next);
        document.getElementById("ket-qua")?.scrollIntoView();
    }

    return (
        <>
            <PublicJobSearch
                values={{
                    q: keyword,
                    location,
                    min: salary,
                    level,
                }}
                locations={locations}
                levels={levels}
                salaryOptions={salaryOptions}
                onSubmit={submitSearch}
                onQuickSearch={(value) => update({ q: value })}
            />

            <div className={styles.container}>
                <PublicJobStats jobs={jobs} />

                <div className={styles.columns}>
                    <PublicJobFilters
                        jobs={jobs}
                        salaryOptions={salaryOptions}
                        selected={{
                            work,
                            tech,
                            perks,
                            salary,
                            savedOnly,
                        }}
                        savedCount={jobs.filter((job) => saved.has(job.id)).length}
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
                    ) : <PublicJobResults
                        visibleJobs={visibleJobs}
                        resultCount={filtered.length}
                        sortOptions={availableSorts}
                        selectedSort={sort.id}
                        saved={saved}
                        page={page}
                        totalPages={pages}
                        onSortChange={(id) => update({ sort: id })}
                        onToggleSaved={toggleSaved}
                        onPageChange={changePage}
                        onClear={clearFilters}
                    />}
                </div>
            </div>
        </>
    );
}

export default PublicJobsPage;
