import { matchPath, Outlet, useLocation } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar.tsx";
import Header from "../../components/Header/Header.tsx";

import type { SidebarRole } from "../../../constants/navigation.ts";
import { ROUTES } from "../../../routers/routePaths";
import { getSessionAccountName, getSessionAvatarUrl } from "../../../services/authService.ts";
import { useCandidateAccount } from "./useCandidateAccount";
import styles from "./MainLayout.module.css";

interface MainLayoutProps {
    role: SidebarRole;
}

function MainLayout({ role }: MainLayoutProps) {
    const { pathname } = useLocation();
    const isCandidate = role === "candidate";
    const isJobCreate = role === "company" && matchPath(ROUTES.RECRUITER.JOB_CREATE, pathname);
    const account = useCandidateAccount(isCandidate, pathname);
    const header = (
        <Header
            role={role}
            accountName={account.profile?.name?.trim() || getSessionAccountName()}
            avatarUrl={account.avatarUrl || getSessionAvatarUrl()}
        />
    );

    if (isCandidate) {
        const isJobHome = Boolean(matchPath(ROUTES.CANDIDATE.DASHBOARD, pathname));
        return (
            <div
                className={`${styles.layout} ${styles.candidateLayout}`}
                data-role={role}
                data-job-home={isJobHome || undefined}
            >
                <div className={styles.headerArea}>{header}</div>
                <main className={styles.candidateContent}>
                    <Outlet context={account} />
                </main>
            </div>
        );
    }

    return (
        <div
            className={styles.layout}
            data-role={role}
            data-view={isJobCreate ? "job-create" : undefined}
        >
            <div className={styles.sidebarArea}>
                <Sidebar role={role} />
            </div>

            <div className={styles.mainArea}>
                <div className={styles.headerArea}>{header}</div>

                <main className={styles.contentArea}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
