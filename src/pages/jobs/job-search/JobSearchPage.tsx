import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../../layouts/templates/main-layout/MainLayout";
import JobSearchView from "../../../features/jobs/job-search/JobSearchView";
import { ROUTES } from "../../../routers/routePaths";
import { jobService } from "../../../services/jobService";
import type { JobItem } from "../../../types/jobTypes";

export default function JobSearchPage() {
    const navigate = useNavigate();

    const [jobs, setJobs] = useState<JobItem[]>([]);
    const [keyword, setKeyword] = useState("");
    const [location, setLocation] = useState("ALL");
    const [category, setCategory] = useState("ALL");
    const [jobType, setJobType] = useState("ALL");
    const [experienceLevel, setExperienceLevel] = useState("ALL");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isMockData, setIsMockData] = useState(false);
    const [error, setError] = useState("");

    const loadJobs = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");
            const result = await jobService.getJobs({
                keyword,
                location,
                category,
                jobType,
                experienceLevel,
                page,
                pageSize: 6,
            });
            setJobs(result.items);
            setTotalPages(result.totalPages);
            setTotal(result.total);
            setIsMockData(Boolean(result.isMockData));
        } catch (err) {
            console.error("Lỗi tải danh sách việc làm:", err);
            setError("Không thể tải danh sách việc làm. Vui lòng thử lại sau.");
        } finally {
            setIsLoading(false);
        }
    }, [category, experienceLevel, jobType, keyword, location, page]);

    useEffect(() => {
        loadJobs();
    }, [loadJobs]);

    const handleResetFilters = () => {
        setKeyword("");
        setLocation("ALL");
        setCategory("ALL");
        setJobType("ALL");
        setExperienceLevel("ALL");
        setPage(1);
    };

    return (
        <MainLayout role="candidate" userRole="Ứng viên">
            <JobSearchView
                jobs={jobs}
                keyword={keyword}
                location={location}
                category={category}
                jobType={jobType}
                experienceLevel={experienceLevel}
                page={page}
                totalPages={totalPages}
                total={total}
                isLoading={isLoading}
                isMockData={isMockData}
                error={error}
                onKeywordChange={(value) => { setKeyword(value); setPage(1); }}
                onLocationChange={(value) => { setLocation(value); setPage(1); }}
                onCategoryChange={(value) => { setCategory(value); setPage(1); }}
                onJobTypeChange={(value) => { setJobType(value); setPage(1); }}
                onExperienceChange={(value) => { setExperienceLevel(value); setPage(1); }}
                onResetFilters={handleResetFilters}
                onPageChange={setPage}
                onSelectJob={(jobId) => navigate(`${ROUTES.CANDIDATE.JOBS}/${jobId}`)}
            />
        </MainLayout>
    );
}
