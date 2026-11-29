import { useEffect, useRef, useState } from "react";
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom";

import {
    Search,
    SlidersHorizontal,
    CircleHelp,
    Bell,
    UserRound,
    LogOut,
    ChevronDown,
} from "lucide-react";

import { ROUTES } from "../../../routers/routePaths.ts";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation.ts";
import { HEADER_CONFIG } from "../../../constants/headerConfig.ts";
import Modal from "../../../components/common/modal/Modal";
import Button from "../../../components/common/button/Button";
import Spinner from "../../../components/common/spinner/Spinner";
import { logout } from "../../../services/authService";

import type { CandidateProfileResponse } from "../../../types/authTypes";
import styles from "./Header.module.css";

interface HeaderProps {
    role: SidebarRole;
    profile?: CandidateProfileResponse | null;
    loadingName?: boolean;
    sectionTitle?: string;
    userName?: string;
    userRole?: string;
}

const detailPages = [
    { path: ROUTES.CANDIDATE.JOB_DETAIL, label: "Chi tiết tuyển dụng" },
    { path: ROUTES.RECRUITER.JOB_CREATE, label: "Tạo tin tuyển dụng" },
];

function Header({
    role,
    profile,
    loadingName = false,
    sectionTitle,
    userName,
    userRole,
}: HeaderProps) {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [search, setSearch] = useState("");
    const [showAccount, setShowAccount] = useState(false);
    const accountArea = useRef<HTMLDivElement>(null);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        if (!showAccount) return;
        function closeOutside(event: PointerEvent) {
            if (event.target instanceof Node && !accountArea.current?.contains(event.target)) {
                setShowAccount(false);
            }
        }
        document.addEventListener("pointerdown", closeOutside);
        return () => document.removeEventListener("pointerdown", closeOutside);
    }, [showAccount]);

    const config = HEADER_CONFIG[role];

    const accountEmail = localStorage.getItem("accountEmail");
    const displayName =
        userName?.trim() ||
        profile?.name?.trim() ||
        accountEmail ||
        config.defaultUserName;

    const profilePath = role === "candidate"
        ? ROUTES.CANDIDATE.PROFILE
        : ROUTES.RECRUITER.PROFILE;

    const currentPage = [...navigation[role], ...detailPages].find(
        (item) => item.path && matchPath(item.path, pathname)
    );
    const pageTitle = sectionTitle || (
        matchPath(profilePath, pathname)
            ? "Hồ sơ cá nhân"
            : currentPage?.label
    );

    // Xử lý mở Modal đăng xuất
    const handleOpenLogoutModal = () => {
        setShowAccount(false);
        setShowLogoutModal(true);
    };

    // Xác nhận đăng xuất
    const handleConfirmLogout = async () => {
        try {
            setIsLoggingOut(true);
            await logout();
        } catch (error) {
            console.error("Lỗi khi đăng xuất:", error);
        } finally {
            setIsLoggingOut(false);
            setShowLogoutModal(false);
            navigate(ROUTES.LOGIN, {
                replace: true,
                state: { toastMessage: "Đăng xuất thành công" },
            });
        }
    };

    const handleCancelLogout = () => {
        setShowLogoutModal(false);
    };

    return (
        <header className={styles.header}>
            {sectionTitle ? (
                <div className={styles.breadcrumb}>
                    Nhà tuyển dụng <span>/</span> <strong>{sectionTitle}</strong>
                </div>
            ) : pageTitle ? (
                <nav className={styles.breadcrumb} aria-label="Đường dẫn điều hướng">
                    <span>{userRole || config.userRole}</span>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page" title={pageTitle}>{pageTitle}</strong>
                </nav>
            ) : (
                <div className={styles.searchArea}>
                    <div className={styles.searchBox}>
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm ...."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button type="button" className={styles.filterButton} title="Bộ lọc">
                        <SlidersHorizontal size={20} />
                    </button>
                </div>
            )}

            <div className={styles.headerRight}>
                <div className={styles.languageToggle} aria-label="Ngôn ngữ hiện tại: Tiếng Việt">
                    <span className={styles.languageActive}>VI</span>
                    <span>EN</span>
                </div>

                <button type="button" className={styles.iconButton} title="Trợ giúp">
                    <CircleHelp size={21} />
                </button>

                <button type="button" className={styles.iconButton} title="Thông báo">
                    <Bell size={21} />
                </button>

                <div className={styles.accountArea} ref={accountArea}>
                    <div className={styles.accountText}>
                        <strong>{displayName}</strong>
                        <span>{userRole || config.userRole}</span>
                    </div>

                    <button
                        type="button"
                        className={styles.avatarButton}
                        onClick={() => setShowAccount(!showAccount)}
                        aria-label="Tài khoản"
                        aria-expanded={showAccount}
                    >
                        <UserRound size={27} />
                        <ChevronDown size={17} />
                    </button>

                    {showAccount && (
                        <div className={styles.accountDropdown}>
                            <Link
                                to={profilePath}
                                className={styles.accountDropdownItem}
                                onClick={() => setShowAccount(false)}
                            >
                                <UserRound size={17} />
                                {loadingName ? <Spinner size="sm" /> : "Thông tin tài khoản"}
                            </Link>

                            <button
                                type="button"
                                className={styles.accountDropdownItem}
                                onClick={handleOpenLogoutModal}
                            >
                                <LogOut size={17} />
                                Đăng xuất
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={showLogoutModal}
                onClose={handleCancelLogout}
                title="Xác nhận đăng xuất"
                footer={
                    <>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleCancelLogout}
                            disabled={isLoggingOut}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="button"
                            variant="danger"
                            onClick={handleConfirmLogout}
                            loading={isLoggingOut}
                        >
                            Đăng xuất
                        </Button>
                    </>
                }
            >
                <p className={styles.logoutModalText}>
                    Bạn có chắc chắn muốn đăng xuất không?
                </p>
            </Modal>
        </header>
    );
}

export default Header;