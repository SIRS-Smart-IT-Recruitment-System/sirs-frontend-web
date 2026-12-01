import { Link, NavLink } from "react-router-dom";

import logoSrc from "../../../assets/logo.png";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation";
import { ROUTES } from "../../../routers/routePaths";

import styles from "./Sidebar.module.css";

interface SidebarProps {
    role: SidebarRole;
    workspace?: boolean;
}

function Sidebar({ role, workspace }: SidebarProps) {
    const candidate = role === "candidate";

    return (
        <aside
            className={workspace ? styles.workspace : styles.sidebar}
            data-candidate={candidate || undefined}
        >
            {candidate ? (
                <Link
                    className={styles.sidebarLogo}
                    to={ROUTES.CANDIDATE.DASHBOARD}
                    aria-label="SIRS, trang chủ"
                >
                    <img
                        src={logoSrc}
                        alt="SIRS"
                        className={styles.sidebarLogoImg}
                    />
                </Link>
            ) : (
                <div
                    className={styles.sidebarLogo}
                    aria-label="SIRS"
                >
                    <img
                        src={logoSrc}
                        alt="SIRS"
                        className={styles.sidebarLogoImg}
                    />
                </div>
            )}

            <nav
                className={styles.sidebarNav}
                aria-label="Điều hướng chính"
            >
                {navigation[role].map(({
                    label,
                    path,
                    icon: Icon,
                    badge,
                    unavailable,
                }) => {
                    const content = (
                        <>
                            <span
                                className={styles.sidebarIcon}
                                aria-hidden="true"
                            >
                                <Icon size={18} />
                            </span>
                            <span>{label}</span>
                            {badge && <span className={styles.navBadge}>{badge}</span>}
                        </>
                    );

                    if (!path || unavailable) {
                        return (
                            <span
                                key={label}
                                className={styles.sidebarLink}
                                aria-disabled="true"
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
