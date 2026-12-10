import { useEffect, useId, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import logoSrc from "../../../assets/logo.png";
import { navigation } from "../../../constants/navigation";
import { ROUTES } from "../../../routers/routePaths";
import styles from "./CandidateNavigation.module.css";

export default function CandidateNavigation() {
    const id = useId();
    const area = useRef<HTMLDivElement>(null);
    const toggle = useRef<HTMLButtonElement>(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    function closeNavigation() {
        setMobileOpen(false);
    }

    useEffect(() => {
        if (!mobileOpen) return;

        function dismiss(event: PointerEvent) {
            if (event.target instanceof Node && !area.current?.contains(event.target)) {
                closeNavigation();
            }
        }

        document.addEventListener("pointerdown", dismiss);
        return () => document.removeEventListener("pointerdown", dismiss);
    }, [mobileOpen]);

    return (
        <div
            className={styles.navigation}
            ref={area}
            onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                    closeNavigation();
                }
            }}
            onKeyDown={(event) => {
                if (event.key !== "Escape" || !mobileOpen) return;
                event.preventDefault();
                toggle.current?.focus();
                closeNavigation();
            }}
        >
            <button
                type="button"
                className={styles.toggle}
                ref={toggle}
                aria-label="Điều hướng ứng viên"
                aria-controls={id}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((open) => !open)}
            >
                <Menu size={22} aria-hidden="true" />
            </button>
            <Link
                className={styles.brand}
                to={ROUTES.CANDIDATE.DASHBOARD}
                aria-label="SIRS, tổng quan ứng viên"
                onClick={closeNavigation}
            >
                <img src={logoSrc} alt="" />
            </Link>
            <nav id={id} className={styles.links} data-open={mobileOpen} aria-label="Điều hướng ứng viên">
                {navigation.candidate.map(({ label, path }) => (
                    <NavLink key={path} to={path} end className={styles.sectionLink} onClick={closeNavigation}>
                        {label}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
