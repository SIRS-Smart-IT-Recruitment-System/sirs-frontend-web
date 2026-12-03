import type { ReactNode } from "react";
import styles from "./ProfileFeedback.module.css";

interface ProfileFeedbackProps {
    variant: "success" | "error";
    as?: "p" | "div";
    children: ReactNode;
}

function ProfileFeedback({ variant, as, children }: ProfileFeedbackProps) {
    const success = variant === "success";
    const Element = as ?? (success ? "p" : "div");

    return (
        <Element
            className={success ? styles.alertSuccess : styles.alertError}
            role={success ? "status" : "alert"}
        >
            {children}
        </Element>
    );
}

export default ProfileFeedback;
