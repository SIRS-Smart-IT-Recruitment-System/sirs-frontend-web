import { ROLE } from "../constants/role";

export const ROUTES = {
    HOME: "/",
    LEGACY_PUBLIC_JOBS: "/jobs",
    PUBLIC_JOB_DETAIL: "/jobs/:id",

    LOGIN: "/login",
    REGISTER: "/register",
    AUTH_OAUTH_CALLBACK: "/auth/oauth/callback",

    CANDIDATE: {
        DASHBOARD: "/candidate/dashboard",
        PROFILE: "/candidate/profile",
        GIT_VERIFICATION: "/candidate/git-verification",
        APPLICATIONS: "/candidate/applications",
        JOBS: "/candidate/jobs",
        JOB_DETAIL: "/candidate/jobs/:id",
        INTERVIEWS: "/candidate/interviews",
    },

    RECRUITER: {
        ENROLLMENT: "/company/enrollment",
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
        SKILLS: "/admin/skills",
        USERS: "/admin/users",
        JOBS: "/admin/jobs",
    },

    INTERVIEWER: "/interviewer",
    NOT_FOUND: "*",
};

export const PUBLIC_JOB_RESULTS = { pathname: ROUTES.HOME, hash: "#ket-qua" };

export function getDashboardPath(role: string | null | undefined) {
    switch (role?.toUpperCase()) {
        case ROLE.INTERVIEW:
            return ROUTES.INTERVIEWER;
        case ROLE.ADMIN:
            return ROUTES.ADMIN.DASHBOARD;
        case ROLE.CANDIDATE:
            return ROUTES.CANDIDATE.DASHBOARD;
        case ROLE.RECRUITER:
            return ROUTES.RECRUITER.DASHBOARD;
        case ROLE.RECRUITER_APPLICANT:
            return ROUTES.RECRUITER.ENROLLMENT;
    }
}
