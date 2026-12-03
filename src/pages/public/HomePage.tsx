import { Navigate } from "react-router-dom";
import { getDashboardPath } from "../../routers/routePaths";
import PublicJobsPage from "./jobs/PublicJobsPage";

export default function HomePage() {
    const dashboard = localStorage.getItem("accessToken")
        ? getDashboardPath(localStorage.getItem("role"))
        : undefined;

    return dashboard ? <Navigate to={dashboard} replace /> : <PublicJobsPage />;
}
