import {
    PanelsTopLeft,
    BriefcaseBusiness,
    CalendarDays,
    UsersRound,
    Building2,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { ROUTES } from "../../../routers/routePaths";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation";
import logoSrc from "../../../assets/logo.png";
import styles from "./Sidebar.module.css";

interface SidebarProps {
    role: SidebarRole;
    progress?: number;
    workspace?: boolean;
}

const companyIcons = {
    "/company/dashboard": PanelsTopLeft,
    "/company/jobs": BriefcaseBusiness,
    "/company/interviews": CalendarDays,
    "/company/candidates": UsersRound,
    "/company/profile": Building2,
};

function Sidebar({ role, progress = 80, workspace }: SidebarProps) {
    const candidate = role === "candidate";
    const menuItems = navigation[role] || [];

    return (
        <aside
            className={workspace ? styles.workspace : styles.sidebar}
            data-candidate={candidate ? "" : undefined}
        >
            {/* Logo */}
            {workspace ? (
                <div className={styles.sidebarLogo}>
                    <img src={logoSrc} alt="SIRS Logo" className={styles.sidebarLogoImg} />
                </div>
            ) : candidate ? (
                <Link
                    className={styles.sidebarLogo}
                    to={ROUTES.CANDIDATE.DASHBOARD}
                    aria-label="SIRS, trang chủ"
                >
                    <img src={logoSrc} alt="SIRS Logo" className={styles.sidebarLogoImg} />
                </Link>
            ) : (
                <div className={styles.sidebarLogo} aria-label="SIRS">
                    <img src={logoSrc} alt="SIRS Logo" className={styles.sidebarLogoImg} />
                </div>
            )}

            {/* Navigation */}
            <nav className={styles.sidebarNav} aria-label="Điều hướng chính">
                {menuItems.map((item) => {
                    const CustomIcon = item.path ? (companyIcons as Record<string, typeof PanelsTopLeft>)[item.path] : undefined;
                    const IconComponent = (workspace && CustomIcon) ? CustomIcon : item.icon;

                    const iconContent = IconComponent ? (
                        <span className={styles.sidebarIcon} aria-hidden="true">
                            <IconComponent size={18} />
                        </span>
                    ) : null;

                    if (workspace && item.path === "/company/jobs") {
                        return (
                            <span
                                key={item.path}
                                className={styles.unavailable}
                                title="Trang quản lý tin chưa được triển khai"
                            >
                                <BriefcaseBusiness size={18} />
                                <span>{item.label}</span>
                            </span>
                        );
                    }

                    if (!item.path) {
                        return (
                            <span
                                key={item.label}
                                className={styles.sidebarLink}
                                aria-label={`${item.label} · Chưa có giao diện`}
                                title={`${item.label} · Chưa có giao diện`}
                                aria-disabled="true"
                            >
                                {iconContent}
                                <span>{item.label}</span>
                                {item.badge && <span className={styles.navBadge}>{item.badge}</span>}
                            </span>
                        );
                    }

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            title={item.label}
                            aria-label={item.label}
                            className={({ isActive }) =>
                                `${styles.sidebarLink} ${isActive ? styles.active : ""}`
                            }
                        >
                            {iconContent}
                            <span>{item.label}</span>
                            {item.badge && <span className={styles.navBadge}>{item.badge}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Profile Progress */}
            {!workspace && candidate && (
                <div className={styles.sidebarProgress}>
                    <h4>Tiến độ hồ sơ</h4>
                    <div className={styles.progressContent}>
                        <div className={styles.progressCircle}>{progress}%</div>
                        <div className={styles.progressInfo}>
                            <span>Đã hoàn thành</span>
                            <small>Hãy bổ sung thông tin còn thiếu</small>
                        </div>
                    </div>
                    <div className={styles.progressBar}>
                        <div className={styles.progressBarFill} style={{ width: `${progress}%` }} />
                    </div>
                </div>
            )}
        </aside>
    );
}

export default Sidebar;
