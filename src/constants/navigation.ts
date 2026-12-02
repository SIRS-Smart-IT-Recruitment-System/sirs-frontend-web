<<<<<<< HEAD
export type SidebarRole = "candidate" | "company" | "admin";
=======
import {
    BriefcaseBusiness,
    CalendarDays,
    GitBranch,
    LayoutDashboard,
    Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ROUTES } from "../routers/routePaths";

export type SidebarRole = "candidate" | "company";
>>>>>>> origin/master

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
            label: "Quản lý tin tuyển dụng",
            path: ROUTES.RECRUITER.JOBS,
            icon: BriefcaseBusiness,
        },
        {
            label: "Lịch phỏng vấn",
            path: ROUTES.RECRUITER.INTERVIEWS,
            icon: CalendarDays,
        },
        {
            label: "Ứng viên phù hợp",
            path: ROUTES.RECRUITER.CANDIDATES,
            icon: Users,
        },
    ],
<<<<<<< HEAD

    admin: [
        {
            label: "Tổng quan",
            path: "/admin/dashboard",
            icon: "▦",
        },
        {
            label: "Duyệt Doanh nghiệp",
            path: "/admin/companies",
            icon: "▣",
        },
        {
            label: "Quản lý Người dùng",
            path: "/admin/users",
            icon: "♙",
        },
        {
            label: "Kiểm duyệt Tin",
            path: "/admin/jobs",
            icon: "⚑",
        },
    ],
};
=======
};
>>>>>>> origin/master
