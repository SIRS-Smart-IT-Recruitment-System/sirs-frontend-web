import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar.tsx";
import Header from "../../components/Header/Header.tsx";

import type { SidebarRole } from "../../../constants/navigation.ts";
import { getSessionAccountName, getSessionAvatarUrl } from "../../../services/authService.ts";
import { useCandidateAccount } from "./useCandidateAccount";
import styles from "./MainLayout.module.css";

interface MainLayoutProps {
    role: SidebarRole;
}

function MainLayout({ role }: MainLayoutProps) {
    const { pathname } = useLocation();
    const isCandidate = role === "candidate";
    const account = useCandidateAccount(isCandidate, pathname);

    return (
        <div
            className={styles.layout}
            data-role={role}
        >
            <div className={styles.sidebarArea}>
                <Sidebar role={role} />
            </div>

            <div className={styles.mainArea}>
                <div className={styles.headerArea}>
                    <Header
                        role={role}
                        accountName={account.profile?.name?.trim() || getSessionAccountName()}
                        avatarUrl={account.profile?.avatarUrl?.trim() || getSessionAvatarUrl()}
                    />
                </div>

                <main className={styles.contentArea}>
                    <Outlet context={isCandidate ? account : undefined} />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
