import { useRef } from "react";
import type { FormEvent } from "react";
import { Search } from "lucide-react";
import {
    Link,
    Outlet,
    useMatch,
    useNavigate,
    useSearchParams,
} from "react-router-dom";
import logoSrc from "../../../assets/logo.png";
import { getDashboardPath, ROUTES } from "../../../routers/routePaths";
import styles from "./PublicLayout.module.css";

function PublicLayout() {
    const [params] = useSearchParams();
    const homeMatch = useMatch(ROUTES.HOME);
    const navigate = useNavigate();
    const searchRef = useRef<HTMLInputElement>(null);
    const keyword = params.get("q") ?? "";
    const accessToken = localStorage.getItem("accessToken");
    const portal = accessToken
        ? getDashboardPath(localStorage.getItem("role"))
        : undefined;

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
        <div className={styles.layout} data-guest-home={homeMatch && !accessToken ? "" : undefined}>
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <Link
                        to={ROUTES.HOME}
                        className={styles.brand}
                        aria-label="SIRS, trang chủ"
                    >
                        <img
                            src={logoSrc}
                            alt="SIRS"
                            className={styles.brandLogoImg}
                        />
                    </Link>
                    {!homeMatch && (
                        <nav
                            className={styles.browse}
                            aria-label="Điều hướng công khai"
                        >
                            <Link to={ROUTES.PUBLIC_JOBS}>Khám phá việc làm</Link>
                        </nav>
                    )}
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
                        aria-label="SIRS, trang chủ"
                    >
                        <img
                            src={logoSrc}
                            alt="SIRS"
                            className={styles.brandLogoImg}
                        />
                    </Link>
                    <small>Smart IT Recruitment System</small>
                    <Link to={ROUTES.PUBLIC_JOBS}>Việc làm IT</Link>
                </div>
            </footer>
        </div>
    );
}

export default PublicLayout;
