export const ROUTES = {
    HOME: "/",

    LOGIN: "/login",
    REGISTER: "/register",

    CANDIDATE: {
        DASHBOARD: "/candidate/dashboard",
        JOBS: "/candidate/jobs",
        JOB_DETAIL: "/candidate/jobs/:id",
        PROFILE: "/candidate/profile",
        GIT_VERIFICATION: "/candidate/git-verification",
    },

    RECRUITER: {
        DASHBOARD: "/company/dashboard",
        PROFILE: "/company/profile",
    },

    ADMIN: {
        DASHBOARD: "/admin/dashboard",
        COMPANIES: "/admin/companies",
        USERS: "/admin/users",
        JOBS: "/admin/jobs",
    },

    NOT_FOUND: "*",
};
