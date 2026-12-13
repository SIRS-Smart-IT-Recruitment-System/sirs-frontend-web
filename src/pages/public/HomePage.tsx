import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Toast from "../../components/common/toast/Toast";
import { ROLE } from "../../constants/role";
import { getDashboardPath, PUBLIC_JOB_RESULTS } from "../../routers/routePaths";
import PublicJobsPage from "./jobs/PublicJobsPage";

export default function HomePage() {
    const location = useLocation();
    const navigate = useNavigate();
    const [toastMessage, setToastMessage] = useState<string | undefined>(location.state?.toastMessage);
    const role = localStorage.getItem("accessToken") ? localStorage.getItem("role")?.toUpperCase() : undefined;
    const dashboard = role === ROLE.RECRUITER_APPLICANT ? undefined : getDashboardPath(role);

    useEffect(() => {
        if (location.state?.toastMessage) {
            const { pathname, search, hash } = location;
            navigate({ pathname, search, hash }, { replace: true, state: null });
        }
    }, [location, navigate]);

    if (dashboard && location.hash !== PUBLIC_JOB_RESULTS.hash) {
        return <Navigate to={dashboard} replace />;
    }

    return (
        <>
            {toastMessage && (
                <Toast message={toastMessage} onClose={() => setToastMessage(undefined)} />
            )}
            <PublicJobsPage />
        </>
    );
}
