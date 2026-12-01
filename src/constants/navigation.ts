import {
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    GitBranch,
    LayoutDashboard,
    UserRound,
    Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ROUTES } from "../routers/routePaths";

export type SidebarRole = "candidate" | "company";

export interface NavigationItem {
    label: string;
    path?: string;
    icon: LucideIcon;
    badge?: string;
    unavailable?: boolean;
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
            label: "Hồ sơ của tôi",
            path: ROUTES.CANDIDATE.PROFILE,
            icon: UserRound,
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
        {
            label: "Hồ sơ doanh nghiệp",
            path: ROUTES.RECRUITER.PROFILE,
            icon: Building2,
        },
    ],
};
