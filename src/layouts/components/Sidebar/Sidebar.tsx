import { Link, NavLink } from "react-router-dom";

import logoSrc from "../../../assets/logo.png";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation";
import { ROUTES } from "../../../routers/routePaths";

import styles from "./Sidebar.module.css";

interface SidebarProps {
    role: SidebarRole;
}

function Sidebar({ role }: SidebarProps) {
    const dashboard = role === "candidate" ? ROUTES.CANDIDATE.DASHBOARD : ROUTES.RECRUITER.DASHBOARD;

    return (
        <aside className={styles.sidebar}>
            <Link
                className={styles.sidebarLogo}
                to={dashboard}
                aria-label="SIRS, trang tổng quan"
            >
                <img src={logoSrc} alt="" className={styles.sidebarLogoImg} />
            </Link>

            <nav
                className={styles.sidebarNav}
                aria-label="Điều hướng chính"
            >
                {navigation[role].map(({
                    label,
                    path,
                    icon: Icon,
                }) => (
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
                        <span
                            className={styles.sidebarIcon}
                            aria-hidden="true"
                        >
                            <Icon size={18} />
                        </span>
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>
<<<<<<< HEAD

            {/* Profile Progress */}
            {role !== "admin" && (
                <div className={styles.sidebarProgress}>
                    <h4>Tiến độ hồ sơ</h4>

                    <div className={styles.progressContent}>
                        <div className={styles.progressCircle}>
                            {progress}%
                        </div>

                        <div className={styles.progressInfo}>
                            <span>Đã hoàn thành</span>
                            <small>Hãy bổ sung thông tin còn thiếu</small>
                        </div>
                    </div>

                    <div className={styles.progressBar}>
                        <div
                            className={styles.progressBarFill}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}
=======
>>>>>>> origin/master
        </aside>
    );
}

export default Sidebar;
