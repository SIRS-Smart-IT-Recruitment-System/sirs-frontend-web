import { useOutletContext } from "react-router-dom";
import JobHome from "../../../components/shared/jobs/job-home/JobHome";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { useCandidateJobRecommendations } from "../../../features/candidate/jobs/job-search/useCandidateJobRecommendations";
import { useCandidateSavedJobs } from "../../../features/candidate/jobs/job-search/useCandidateSavedJobs";
import type { CandidateAccount } from "../../../layouts/templates/main-layout/useCandidateAccount";
import { jobService } from "../../../services/jobService";

function CandidateDashboardPage() {
    const { profile } = useOutletContext<CandidateAccount>();
    const listings = useJobListings(jobService.listPublicJobs);
    const recommendations = useCandidateJobRecommendations(profile?.candidateId, listings.jobs);
    const { saved, toggleSaved } = useCandidateSavedJobs();

    return (
        <JobHome
            listings={listings}
            saved={saved}
            onToggleSaved={toggleSaved}
            recommendations={recommendations}
        />
    );
}

export default CandidateDashboardPage;
