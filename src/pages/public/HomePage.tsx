import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Toast from "../../components/common/toast/Toast";
import { getDashboardPath } from "../../routers/routePaths";
import PublicJobsPage from "./jobs/PublicJobsPage";

export default function HomePage() {
    const location = useLocation();
    const navigate = useNavigate();
    const [toastMessage, setToastMessage] = useState<string | undefined>(location.state?.toastMessage);
    const dashboard = localStorage.getItem("accessToken")
        ? getDashboardPath(localStorage.getItem("role"))
        : undefined;

    useEffect(() => {
        if (location.state?.toastMessage) {
            const { pathname, search, hash } = location;
            navigate({ pathname, search, hash }, { replace: true, state: null });
        }
    }, [location, navigate]);

    if (dashboard) return <Navigate to={dashboard} replace />;

    return (
        <>
            {toastMessage && (
                <Toast message={toastMessage} onClose={() => setToastMessage(undefined)} />
            )}
            <PublicJobsPage home />
        </>
    );
}
