import type { ReactNode } from "react";
import styles from "./CompanyPanel.module.css";

interface CompanyPanelProps {
    title: string;
    icon: ReactNode;
    action?: ReactNode;
    id?: string;
    tabIndex?: number;
    children: ReactNode;
}

function CompanyPanel({
    title,
    icon,
    action,
    id,
    tabIndex,
    children,
}: CompanyPanelProps) {
    return (
        <section
            className={styles.panel}
            id={id}
            tabIndex={tabIndex}
        >
            <div className={styles.heading}>
                <h2>
                    {icon} {title}
                </h2>
                {action}
            </div>
            {children}
        </section>
    );
}

interface CompanyPanelRowProps {
    as?: "div" | "li";
    children: ReactNode;
}

export function CompanyPanelRow({
    as: Row = "li",
    children,
}: CompanyPanelRowProps) {
    return <Row className={styles.row}>{children}</Row>;
}

export function CompanyPanelTag({ children }: { children: ReactNode }) {
    return <span className={styles.tag}>{children}</span>;
}

export function CompanyPanelTags({ items }: { items: readonly string[] }) {
    return (
        <div className={styles.tags}>
            {items.map((item) => (
                <CompanyPanelTag key={item}>
                    {item}
                </CompanyPanelTag>
            ))}
        </div>
    );
}

export default CompanyPanel;
