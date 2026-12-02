import { ROUTES } from "../routers/routePaths";
import type { SidebarRole } from "./navigation";

interface HeaderConfig {
    defaultUserName: string;
    userRole: string;
    profile: {
        path: string;
        title: string;
    };
}

export const HEADER_CONFIG: Record<SidebarRole, HeaderConfig> = {
    candidate: {
        defaultUserName: "Tài khoản ứng viên",
        userRole: "Ứng viên",
        profile: {
            path: ROUTES.CANDIDATE.PROFILE,
            title: "Hồ sơ cá nhân",
        },
    },

    company: {
        defaultUserName: "Tài khoản nhà tuyển dụng",
        userRole: "Nhà tuyển dụng",
        profile: {
            path: ROUTES.RECRUITER.PROFILE,
            title: "Hồ sơ doanh nghiệp",
        },
    },

    admin: {
        defaultUserName: "Quản trị viên",
        userRole: "Admin",
        profile: {
            path: ROUTES.ADMIN.DASHBOARD,
            title: "Tổng quan quản trị",
        },
    },
};
