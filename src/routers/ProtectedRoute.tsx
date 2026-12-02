import { Fragment, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getDashboardPath, ROUTES } from "./routePaths";
import { ROLE } from "../constants/role";
import type { SidebarRole } from "../constants/navigation";

interface ProtectedRouteProps {
    role?: SidebarRole;
    allowedRoles?: string[];
    children: ReactNode;
}

function subscribe(notify: () => void) {
    window.addEventListener("storage", notify);
    return () => window.removeEventListener("storage", notify);
}

function ProtectedRoute({ children, role, allowedRoles }: ProtectedRouteProps) {
    const token = useSyncExternalStore(subscribe, () => localStorage.getItem("accessToken"));
    const storedRole = useSyncExternalStore(subscribe, () => localStorage.getItem("role"));

    const accountRole = storedRole?.toUpperCase();
    const dashboard = getDashboardPath(accountRole);

    if (!token || !dashboard) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    if (allowedRoles && allowedRoles.length > 0) {
        if (!accountRole || !allowedRoles.includes(accountRole)) {
            return <Navigate to={dashboard} replace />;
        }
    } else if (role) {
        const expectedRole =
            role === "admin"
                ? ROLE.ADMIN
                : role === "candidate"
                  ? ROLE.CANDIDATE
                  : ROLE.RECRUITER;
        if (accountRole !== expectedRole) {
            return <Navigate to={dashboard} replace />;
        }
    }

    return <Fragment key={token}>{children}</Fragment>;
}

export default ProtectedRoute;
