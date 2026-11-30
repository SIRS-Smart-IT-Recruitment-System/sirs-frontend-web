import type { ReactNode } from "react";
import styles from "./JobEmptyState.module.css";

interface JobEmptyStateProps {
    icon: ReactNode;
    title: string;
    description: string;
    children?: ReactNode;
}

function JobEmptyState({
    icon,
    title,
    description,
    children,
}: JobEmptyStateProps) {
    return (
        <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>{icon}</div>
            <h3>{title}</h3>
            <p>{description}</p>
            {children}
        </div>
    );
}

export default JobEmptyState;
