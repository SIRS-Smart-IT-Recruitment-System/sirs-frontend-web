import { Link, NavLink } from "react-router-dom";

import BrandLogo from "../BrandLogo";
import logoSrc from "../../../assets/logo.png";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation";
import { ROUTES } from "../../../routers/routePaths";

import styles from "./Sidebar.module.css";

interface SidebarProps {
    role: SidebarRole;
}

function Sidebar({ role }: SidebarProps) {
    const dashboard =
        role === "admin"
            ? ROUTES.ADMIN.DASHBOARD
            : role === "candidate"
              ? ROUTES.CANDIDATE.DASHBOARD
              : ROUTES.RECRUITER.DASHBOARD;

    return (
        <aside className={styles.sidebar} data-company={role === "company" || undefined}>
            <Link
                className={styles.sidebarLogo}
                to={dashboard}
                aria-label="SIRS, trang tổng quan"
            >
                {role === "company" ? (
                    <>
                        <BrandLogo className={styles.wordmark} />
                        <BrandLogo className={styles.compactMark} compact />
                    </>
                ) : <img src={logoSrc} alt="" className={styles.sidebarLogoImg} />}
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
        </aside>
    );
}

export default Sidebar;
