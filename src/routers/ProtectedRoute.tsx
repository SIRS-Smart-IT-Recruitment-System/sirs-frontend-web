import { Fragment, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getDashboardPath, ROUTES } from "./routePaths";

import { ROLE } from "../constants/role";
import type { SidebarRole } from "../constants/navigation";

interface ProtectedRouteProps {
    role: SidebarRole;
    children: ReactNode;
}

function subscribe(notify: () => void) {
    window.addEventListener("storage", notify);
    return () => window.removeEventListener("storage", notify);
}

function ProtectedRoute({ children, role }: ProtectedRouteProps) {
    const token = useSyncExternalStore(subscribe, () => localStorage.getItem("accessToken"));
    const storedRole = useSyncExternalStore(subscribe, () => localStorage.getItem("role"));

    const accountRole = storedRole?.toUpperCase();
    const dashboard = getDashboardPath(accountRole);

    if (!token || !dashboard) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    const expectedRole = role === "candidate" ? ROLE.CANDIDATE : ROLE.RECRUITER;
    if (accountRole !== expectedRole) {
        return <Navigate to={dashboard} replace />;
    }

    return <Fragment key={token}>{children}</Fragment>;
}

export default ProtectedRoute;
