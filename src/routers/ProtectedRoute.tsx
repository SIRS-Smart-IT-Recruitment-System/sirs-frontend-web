import { Fragment, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "./routePaths";

import { ROLE } from "../constants/role";
import type { SidebarRole } from "../constants/navigation";

interface ProtectedRouteProps {
    role: SidebarRole;
    children: ReactNode;
    requiredRole?: string;
}

function subscribe(notify: () => void) {
    window.addEventListener("storage", notify);
    return () => window.removeEventListener("storage", notify);
}

function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
    const token = useSyncExternalStore(subscribe, () => localStorage.getItem("accessToken"));
    const role = useSyncExternalStore(subscribe, () => localStorage.getItem("role"));
function ProtectedRoute({ children, role }: ProtectedRouteProps) {
    const token = localStorage.getItem("accessToken");

    if (!token || (requiredRole && requiredRole !== role)) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    return <Fragment key={token}>{children}</Fragment>;
    const accountRole = localStorage.getItem("role")?.toUpperCase();
    if (role === "company" && accountRole === ROLE.CANDIDATE) {
        return <Navigate to={ROUTES.CANDIDATE.DASHBOARD} replace />;
    }
    if (role === "candidate" && accountRole === ROLE.RECRUITER) {
        return <Navigate to={ROUTES.RECRUITER.PROFILE} replace />;
    }
    return <>{children}</>;
}

export default ProtectedRoute;
