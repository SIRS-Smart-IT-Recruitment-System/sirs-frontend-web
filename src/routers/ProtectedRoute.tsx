import { Fragment, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
<<<<<<< HEAD
import { ROLE } from "../constants/role";
import { ROUTES } from "./routePaths";
=======
import { getDashboardPath, ROUTES } from "./routePaths";

import { ROLE } from "../constants/role";
import type { SidebarRole } from "../constants/navigation";
>>>>>>> origin/master

interface ProtectedRouteProps {
    role: SidebarRole;
    children: ReactNode;
    allowedRoles?: string[];
}

<<<<<<< HEAD
function getFallbackRouteByRole(role: string): string {
    if (role === ROLE.ADMIN) return ROUTES.ADMIN.DASHBOARD;
    if (role === ROLE.RECRUITER) return ROUTES.RECRUITER.PROFILE;
    if (role === ROLE.CANDIDATE) return ROUTES.CANDIDATE.PROFILE;
    return ROUTES.LOGIN;
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const token = localStorage.getItem("accessToken");
=======
function subscribe(notify: () => void) {
    window.addEventListener("storage", notify);
    return () => window.removeEventListener("storage", notify);
}
>>>>>>> origin/master

function ProtectedRoute({ children, role }: ProtectedRouteProps) {
    const token = useSyncExternalStore(subscribe, () => localStorage.getItem("accessToken"));
    const storedRole = useSyncExternalStore(subscribe, () => localStorage.getItem("role"));

    const accountRole = storedRole?.toUpperCase();
    const dashboard = getDashboardPath(accountRole);

    if (!token || !dashboard) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

<<<<<<< HEAD
    if (allowedRoles && allowedRoles.length > 0) {
        const userRole = (localStorage.getItem("role") || "").toUpperCase();
        if (!allowedRoles.includes(userRole)) {
            return <Navigate to={getFallbackRouteByRole(userRole)} replace />;
        }
    }

    return <>{children}</>;
=======
    const expectedRole = role === "candidate" ? ROLE.CANDIDATE : ROLE.RECRUITER;
    if (accountRole !== expectedRole) {
        return <Navigate to={dashboard} replace />;
    }

    return <Fragment key={token}>{children}</Fragment>;
>>>>>>> origin/master
}

export default ProtectedRoute;
