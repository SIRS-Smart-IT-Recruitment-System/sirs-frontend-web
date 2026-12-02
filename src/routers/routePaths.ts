import { ROLE } from "../constants/role";

export const ROUTES = {
    HOME: "/",
    PUBLIC_JOBS: "/jobs",
    PUBLIC_JOB_DETAIL: "/jobs/:id",

    LOGIN: "/login",
    REGISTER: "/register",
    AUTH_OAUTH_CALLBACK: "/auth/oauth/callback",

    CANDIDATE: {
        DASHBOARD: "/candidate/dashboard",
        JOBS: "/candidate/jobs",
        JOB_DETAIL: "/candidate/jobs/:id",
        PROFILE: "/candidate/profile",
        GIT_VERIFICATION: "/candidate/git-verification",
        JOBS: "/candidate/jobs",
        JOB_DETAIL: "/candidate/jobs/:id",
        INTERVIEWS: "/candidate/interviews",
    },

    RECRUITER: {
        DASHBOARD: "/company/dashboard",
        PROFILE: "/company/profile",
        JOBS: "/company/jobs",
        JOB_CREATE: "/company/jobs/create",
        INTERVIEWS: "/company/interviews",
        CANDIDATES: "/company/candidates",
    },

    ADMIN: {
        DASHBOARD: "/admin/dashboard",
        COMPANIES: "/admin/companies",
        USERS: "/admin/users",
        JOBS: "/admin/jobs",
    },

    NOT_FOUND: "*",
};

export function getDashboardPath(role: string | null | undefined) {
    switch (role?.toUpperCase()) {
        case ROLE.CANDIDATE:
            return ROUTES.CANDIDATE.DASHBOARD;
        case ROLE.RECRUITER:
            return ROUTES.RECRUITER.DASHBOARD;
    }
}
