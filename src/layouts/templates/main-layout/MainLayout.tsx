import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar.tsx";
import Header from "../../components/Header/Header.tsx";

import type { SidebarRole } from "../../../constants/navigation.ts";
import { useCandidateAccount } from "./useCandidateAccount";
import styles from "./MainLayout.module.css";

interface MainLayoutProps {
    role: SidebarRole;
    children?: ReactNode;
    sectionTitle?: string;
    userName?: string;
    userRole?: string;
}

function MainLayout({
    children,
    role,
    sectionTitle,
    userName,
    userRole,
}: MainLayoutProps) {
    const account = useCandidateAccount(role === "candidate");

    return (
        <div
            className={sectionTitle ? styles.workspace : styles.layout}
            data-role={role}
        >
            <div className={styles.sidebarArea}>
                <Sidebar
                    role={role}
                    workspace={Boolean(sectionTitle)}
                />
            </div>

            <div className={styles.mainArea}>
                <div className={styles.headerArea}>
                    <Header
                        role={role}
                        profile={account.profile}
                        loadingName={account.loading}
                        sectionTitle={sectionTitle}
                        userName={userName}
                        userRole={userRole}
                    />
                </div>

                <main className={styles.contentArea}>
                    {children ?? <Outlet context={account} />}
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
