export const ROUTES = {
    HOME: "/",
    PUBLIC_JOBS: "/jobs",
    PUBLIC_JOB_DETAIL: "/jobs/:id",

    LOGIN: "/login",
    REGISTER: "/register",

    CANDIDATE: {
        DASHBOARD: "/candidate/dashboard",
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

    NOT_FOUND: "*",
};
