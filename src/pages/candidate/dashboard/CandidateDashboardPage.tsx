import { useOutletContext } from "react-router-dom";
import DashboardOverview from "../../../features/candidate/dashboard/dashboard-overview/DashboardOverview";
import DashboardOpportunities from "../../../features/candidate/dashboard/dashboard-opportunities/DashboardOpportunities";
import DashboardInsights from "../../../features/candidate/dashboard/dashboard-insights/DashboardInsights";
import type { CandidateAccount } from "../../../layouts/templates/main-layout/useCandidateAccount";
import styles from "./CandidateDashboardPage.module.css";

function CandidateDashboardPage() {
    const { profile, loading } = useOutletContext<CandidateAccount>();

    return (
        <div className={styles.dashboard}>
            <DashboardOverview name={profile?.name?.trim()} candidateId={profile?.candidateId} />
            <div className={styles.columns}>
                <div className={styles.stack}>
                    <DashboardOpportunities />
                </div>
                <DashboardInsights profile={profile} loading={loading} />
            </div>
        </div>
    );
}

export default CandidateDashboardPage;
