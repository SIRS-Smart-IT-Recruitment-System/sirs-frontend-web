import JobCatalog from "../job-catalog/JobCatalog";
import { jobCatalogSalaryOptions, useJobCatalogSearch } from "../job-catalog/useJobCatalogSearch";
import type { useJobListings } from "../useJobListings";
import JobHomeSearch from "./JobHomeSearch";
import JobHomeStats from "./JobHomeStats";
import styles from "./JobHome.module.css";

interface JobHomeProps {
    listings: ReturnType<typeof useJobListings>;
    saved: ReadonlySet<string>;
    onToggleSaved: (id: string) => void;
    recommendations?: ReadonlyMap<string, string>;
}

export default function JobHome({ listings, saved, onToggleSaved, recommendations }: JobHomeProps) {
    const query = useJobCatalogSearch();
    const { params } = query;
    const isCandidate = recommendations !== undefined;
    const locations = [...new Set(listings.jobs.map((job) => job.location).filter(Boolean))].sort();
    const levels = [...new Set(listings.jobs.map((job) => job.level).filter(Boolean))].sort();

    return (
        <>
            <JobHomeSearch
                description={isCandidate
                    ? "Tìm vị trí theo công nghệ, cấp bậc và mức lương. Lưu tin quan tâm hoặc xem gợi ý theo kỹ năng GitHub của bạn."
                    : undefined}
                values={{
                    q: params.get("q") ?? "",
                    location: params.get("location") ?? "",
                    min: params.get("min") ?? "",
                    level: params.get("level") ?? "",
                }}
                locations={locations}
                levels={levels}
                salaryOptions={jobCatalogSalaryOptions}
                onSubmit={(values) => query.submitSearch({ ...values })}
                onQuickSearch={(value) => query.update({ q: value })}
            />

            <div className={styles.container}>
                {!isCandidate && <JobHomeStats jobs={listings.jobs} />}
                <JobCatalog
                    className={isCandidate ? undefined : styles.catalog}
                    listings={listings}
                    query={query}
                    saved={saved}
                    onToggleSaved={onToggleSaved}
                    recommendations={recommendations}
                />
            </div>
        </>
    );
}
