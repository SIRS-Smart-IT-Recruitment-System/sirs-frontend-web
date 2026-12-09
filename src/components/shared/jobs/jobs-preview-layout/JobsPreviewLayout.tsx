import type { ReactNode } from "react";
import styles from "./JobsPreviewLayout.module.css";

interface JobsPreviewLayoutProps {
    children: ReactNode;
    className?: string;
}

function JobsPreviewLayout({
    children,
    className = "",
}: JobsPreviewLayoutProps) {
    return (
        <div className={styles.page + (className ? " " + className : "")}>
            {children}
        </div>
    );
}

export default JobsPreviewLayout;
