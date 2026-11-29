import { Network, PanelsTopLeft, BriefcaseBusiness, CalendarDays, UsersRound, Building2 } from "lucide-react";
import { NavLink } from "react-router-dom";
import { navigation } from "../../../constants/navigation.ts";
import type { SidebarRole } from "../../../constants/navigation.ts";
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
    const menuItems = navigation[role];

    return (
        <aside className={workspace ? styles.workspace : styles.sidebar}>
            {/* Logo */}
            <div className={styles.sidebarLogo}>
                {workspace && <Network size={30} />}
                <span>SIRS</span>
            </div>

            {/* Navigation */}
            <nav className={styles.sidebarNav}>
                {menuItems.map((item) => {
                    const Icon = companyIcons[item.path as keyof typeof companyIcons];
                    if (workspace && item.path === "/company/jobs")
                        return (
                            <span
                                key={item.path}
                                className={styles.unavailable}
                                title="Trang quản lý tin chưa được triển khai"
                            >
                                <BriefcaseBusiness size={18} />
                                {item.label}
                            </span>
                        );
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `${styles.sidebarLink} ${isActive ? styles.active : ""}`
                            }
                        >
                            <span className={styles.sidebarIcon}>
                                {workspace && Icon ? <Icon size={18} /> : item.icon}
                            </span>

                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Profile Progress */}
            {!workspace && (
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
}

function Sidebar({ role }: SidebarProps) {
    const candidate = role === "candidate";

    return (
        <aside className={styles.sidebar} data-candidate={candidate || undefined}>
            {candidate ? (
                <Link
                    className={styles.sidebarLogo}
                    to={ROUTES.CANDIDATE.DASHBOARD}
                    aria-label="SIRS AI OS, trang chủ"
                >
                    <BrainCircuit size={34} className={styles.brandIcon} />
                    <span>SIRS AI OS</span>
                </Link>
            ) : (
                <div className={styles.sidebarLogo} aria-label="SIRS">
                    <Layers size={34} className={styles.brandIcon} />
                    <span>SIRS</span>
                </div>
            )}

            <nav className={styles.sidebarNav} aria-label="Điều hướng chính">
                {navigation[role].map(({ label, path, icon: Icon, badge }) => {
                    const content = (
                        <>
                            <span className={styles.sidebarIcon} aria-hidden="true">
                                <Icon size={18} />
                            </span>
                            <span>{label}</span>
                            {badge && <span className={styles.navBadge}>{badge}</span>}
                        </>
                    );

                    if (!path) {
                        return (
                            <span
                                key={label}
                                className={styles.sidebarLink}
                                aria-label={label + " · Chưa có giao diện"}
                                title={label + " · Chưa có giao diện"}
                            >
                                {content}
                            </span>
                        );
                    }

                    return (
                        <NavLink
                            key={path}
                            to={path}
                            title={label}
                            aria-label={label}
                            className={({ isActive }) =>
                                isActive
                                    ? `${styles.sidebarLink} ${styles.active}`
                                    : styles.sidebarLink
                            }
                        >
                            {content}
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}

export default Sidebar;
