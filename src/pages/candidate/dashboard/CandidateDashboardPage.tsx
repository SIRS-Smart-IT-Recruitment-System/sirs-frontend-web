import { useOutletContext } from "react-router-dom";
import DashboardOverview from "../../../features/candidate/dashboard/dashboard-overview/DashboardOverview";
import DashboardOpportunities from "../../../features/candidate/dashboard/dashboard-opportunities/DashboardOpportunities";
import DashboardInsights from "../../../features/candidate/dashboard/dashboard-insights/DashboardInsights";
import type { CandidateAccount } from "../../../layouts/templates/main-layout/useCandidateAccount";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { useCandidateJobRecommendations } from "../../../features/candidate/jobs/job-search/useCandidateJobRecommendations";
import { jobService } from "../../../services/jobService";
import styles from "./CandidateDashboardPage.module.css";

function CandidateDashboardPage() {
    const { profile, avatarUrl, loading } = useOutletContext<CandidateAccount>();
    const { jobs, loading: jobsLoading, error: jobsError } = useJobListings(jobService.listPublicJobs);
    const recommendations = useCandidateJobRecommendations(profile?.candidateId, jobs);

    return (
        <div className={styles.dashboard}>
            <DashboardOverview name={profile?.name?.trim()} candidateId={profile?.candidateId} />
            <div className={styles.columns}>
                <div className={styles.stack}>
                    <DashboardOpportunities jobs={jobs} recommendations={recommendations}
                        jobsLoading={jobsLoading} jobsError={jobsError} />
                </div>
            <DashboardInsights profile={profile} avatarUrl={avatarUrl} loading={loading} jobs={jobs} />
            </div>
        </div>
    );
}

export default CandidateDashboardPage;
