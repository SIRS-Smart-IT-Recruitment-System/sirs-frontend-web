import JobHome from "../../../components/shared/jobs/job-home/JobHome";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { useSavedJobs } from "../../../components/shared/jobs/useSavedJobs";
import { jobService } from "../../../services/jobService";

function PublicJobsPage() {
    const { saved, toggleSaved } = useSavedJobs("sirs-public-saved-jobs");
    const listings = useJobListings(jobService.listPublicJobs);
    return <JobHome listings={listings} saved={saved} onToggleSaved={toggleSaved} />;
}

export default PublicJobsPage;
