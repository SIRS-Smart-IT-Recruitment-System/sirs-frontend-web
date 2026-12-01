import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROLE } from "../constants/role";
import { ROUTES } from "./routePaths";

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: string[];
}

function getFallbackRouteByRole(role: string): string {
    if (role === ROLE.ADMIN) return ROUTES.ADMIN.DASHBOARD;
    if (role === ROLE.RECRUITER) return ROUTES.RECRUITER.PROFILE;
    if (role === ROLE.CANDIDATE) return ROUTES.CANDIDATE.PROFILE;
    return ROUTES.LOGIN;
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const token = localStorage.getItem("accessToken");

    if (!token) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    if (allowedRoles && allowedRoles.length > 0) {
        const userRole = (localStorage.getItem("role") || "").toUpperCase();
        if (!allowedRoles.includes(userRole)) {
            return <Navigate to={getFallbackRouteByRole(userRole)} replace />;
        }
    }

    return <>{children}</>;
}

export default ProtectedRoute;
