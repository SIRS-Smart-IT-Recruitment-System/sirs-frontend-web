import {
    BriefcaseBusiness, ClipboardList, Tags,
    Building2,
    CalendarDays,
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
            label: "Việc làm của tôi",
            path: ROUTES.CANDIDATE.JOBS,
            icon: BriefcaseBusiness,
        },
        { label: "Hồ sơ đã nộp", path: ROUTES.CANDIDATE.APPLICATIONS, icon: ClipboardList },
        {
            label: "Lịch phỏng vấn",
            path: ROUTES.CANDIDATE.INTERVIEWS,
            icon: CalendarDays,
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
            label: "Quản lý ứng viên",
            path: ROUTES.RECRUITER.CANDIDATES,
            icon: Users,
        },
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
        { label: "Danh mục kỹ năng", path: ROUTES.ADMIN.SKILLS, icon: Tags },
        {
            label: "Kiểm duyệt Tin",
            path: ROUTES.ADMIN.JOBS,
            icon: ShieldAlert,
        },
    ],
};
