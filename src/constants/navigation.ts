import {
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    GitBranch,
    LayoutDashboard,
    ShieldAlert,
    UserCog,
    Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ROUTES } from "../routers/routePaths";

export type SidebarRole = "candidate" | "company" | "admin";

export interface NavigationItem {
    label: string;
    path: string;
    icon: LucideIcon;
}

export const navigation: Record<SidebarRole, NavigationItem[]> = {
    candidate: [
        {
            label: "Tổng quan",
            path: ROUTES.CANDIDATE.DASHBOARD,
            icon: LayoutDashboard,
        },
        {
            label: "Tìm việc & đề xuất",
            path: ROUTES.CANDIDATE.JOBS,
            icon: BriefcaseBusiness,
        },
        {
            label: "Lịch phỏng vấn",
            path: ROUTES.CANDIDATE.INTERVIEWS,
            icon: CalendarDays,
        },
        {
            label: "Đánh giá năng lực Git",
            path: ROUTES.CANDIDATE.GIT_VERIFICATION,
            icon: GitBranch,
        },
    ],

    company: [
        {
            label: "Tổng quan",
            path: ROUTES.RECRUITER.DASHBOARD,
            icon: LayoutDashboard,
        },
        {
            label: "Quản lý tuyển dụng",
            path: ROUTES.RECRUITER.JOBS,
            icon: BriefcaseBusiness,
        },
        {
            label: "Lịch phỏng vấn",
            path: ROUTES.RECRUITER.INTERVIEWS,
            icon: CalendarDays,
        },
        {
            label: "Quản lý ứng viên",
            path: ROUTES.RECRUITER.CANDIDATES,
            icon: Users,
        },
        { label: "Hồ sơ nhà tuyển dụng", path: ROUTES.RECRUITER.PROFILE, icon: Building2 },
    ],

    admin: [
        {
            label: "Tổng quan",
            path: ROUTES.ADMIN.DASHBOARD,
            icon: LayoutDashboard,
        },
        {
            label: "Duyệt Doanh nghiệp",
            path: ROUTES.ADMIN.COMPANIES,
            icon: Building2,
        },
        {
            label: "Quản lý Người dùng",
            path: ROUTES.ADMIN.USERS,
            icon: UserCog,
        },
        {
            label: "Kiểm duyệt Tin",
            path: ROUTES.ADMIN.JOBS,
            icon: ShieldAlert,
        },
    ],
};
