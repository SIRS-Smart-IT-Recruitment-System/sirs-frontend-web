import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { BrainCircuit, Search } from "lucide-react";
import {
    Link,
    Outlet,
    useNavigate,
    useSearchParams,
} from "react-router-dom";
import { ROLE } from "../../../constants/role";
import { ROUTES } from "../../../routers/routePaths";
import styles from "./PublicLayout.module.css";

function PublicLayout() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const searchRef = useRef<HTMLInputElement>(null);
    const keyword = params.get("q") ?? "";
    const role =
        localStorage.getItem("accessToken") && localStorage.getItem("role")?.toUpperCase();
    const portal =
        role === ROLE.CANDIDATE
            ? ROUTES.CANDIDATE.DASHBOARD
            : role === ROLE.RECRUITER
              ? ROUTES.RECRUITER.PROFILE
              : null;

    useEffect(() => {
        function focusSearch(event: KeyboardEvent) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                searchRef.current?.focus();
            }
        }
        window.addEventListener("keydown", focusSearch);
        return () => window.removeEventListener("keydown", focusSearch);
    }, []);

    function search(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const query = searchRef.current?.value.trim() ?? "";
        navigate({
            pathname: ROUTES.PUBLIC_JOBS,
            search: query ? new URLSearchParams({ q: query }).toString() : "",
            hash: "ket-qua",
        });
    }

    return (
        <div className={styles.layout}>
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <Link
                        to={ROUTES.HOME}
                        className={styles.brand}
                        aria-label="SIRS AI OS, trang chủ"
                    >
                        <span className={styles.mark}>
                            <BrainCircuit
                                size={22}
                                aria-hidden="true"
                            />
                        </span>
                        <span>
                            SIRS <b>AI OS</b>
                            <small>Recruitment Intelligence</small>
                        </span>
                    </Link>
                    <nav
                        className={styles.browse}
                        aria-label="Điều hướng công khai"
                    >
                        <Link to={ROUTES.PUBLIC_JOBS}>Khám phá việc làm</Link>
                    </nav>
                    <form
                        className={styles.search}
                        role="search"
                        onSubmit={search}
                    >
                        <Search
                            size={17}
                            aria-hidden="true"
                        />
                        <input
                            ref={searchRef}
                            key={keyword}
                            defaultValue={keyword}
                            aria-label="Tìm nhanh việc làm"
                            placeholder="Tìm kỹ năng, vị trí..."
                        />
                        <kbd>Ctrl K</kbd>
                    </form>
                    <div className={styles.auth}>
                        {portal ? (
                            <Link
                                className={styles.primary}
                                to={portal}
                            >
                                Vào trang của tôi
                            </Link>
                        ) : (
                            <>
                                <Link to={ROUTES.LOGIN}>Đăng nhập</Link>
                                <Link
                                    className={styles.primary}
                                    to={ROUTES.REGISTER}
                                >
                                    Bắt đầu ngay
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>
            <main className={styles.content}>
                <Outlet />
            </main>
            <footer className={styles.footer}>
                <div className={styles.footerInner}>
                    <Link
                        to={ROUTES.HOME}
                        className={styles.brand}
                    >
                        <span className={styles.mark}>
                            <BrainCircuit
                                size={20}
                                aria-hidden="true"
                            />
                        </span>
                        <span>
                            SIRS <b>AI OS</b>
                        </span>
                    </Link>
                    <small>Smart IT Recruitment System</small>
                    <Link to={ROUTES.PUBLIC_JOBS}>Việc làm IT</Link>
                </div>
            </footer>
        </div>
    );
}

export default PublicLayout;
