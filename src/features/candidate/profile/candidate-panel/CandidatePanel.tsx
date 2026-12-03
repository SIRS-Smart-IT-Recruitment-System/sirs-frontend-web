import type { ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./CandidatePanel.module.css";

type CandidatePanelProps = Pick<
    ComponentPropsWithoutRef<"section">,
    "id" | "aria-label" | "children"
>;

function CandidatePanel(props: CandidatePanelProps) {
    return <section {...props} className={styles.card} />;
}

interface CandidatePanelHeadingProps {
    title: string;
    as?: "header" | "div";
    children?: ReactNode;
}

export function CandidatePanelHeading({
    title,
    as: Heading = "header",
    children,
}: CandidatePanelHeadingProps) {
    return (
        <Heading className={styles.heading}>
            <h2>{title}</h2>
            {children}
        </Heading>
    );
}

export default CandidatePanel;
