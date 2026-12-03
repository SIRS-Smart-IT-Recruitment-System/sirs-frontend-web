import { useEffect, useId, useRef, useState } from "react";
import {
    matchPath,
    NavLink,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { Bell, ChevronDown, CircleHelp, UserRound, LogOut } from "lucide-react";

import { ROUTES } from "../../../routers/routePaths.ts";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation.ts";
import { HEADER_CONFIG } from "../../../constants/headerConfig.ts";
import Avatar from "../../../components/common/avatar/Avatar";
import Modal from "../../../components/common/modal/Modal";
import Button from "../../../components/common/button/Button";
import { getLoginName, logout } from "../../../services/authService";

import styles from "./Header.module.css";

interface HeaderProps {
    role: SidebarRole;
    accountName?: string;
    avatarUrl?: string;
}

const detailPages = [
    {
        path: ROUTES.RECRUITER.DASHBOARD,
        label: "Tổng quan tuyển dụng",
    },
    {
        path: ROUTES.CANDIDATE.JOB_DETAIL,
        label: "Chi tiết tuyển dụng",
    },
    {
        path: ROUTES.RECRUITER.JOB_CREATE,
        label: "Tạo tin tuyển dụng",
    },
];

function Header({
    role,
    accountName,
    avatarUrl,
}: HeaderProps) {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [showHelp, setShowHelp] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showAccount, setShowAccount] = useState(false);
    const accountArea = useRef<HTMLDivElement>(null);
    const accountButton = useRef<HTMLButtonElement>(null);
    const accountPanel = useId();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    useEffect(() => {
        if (!showAccount) return;
        function closeOutside(event: PointerEvent) {
            if (
                event.target instanceof Node &&
                !accountArea.current?.contains(event.target)
            ) {
                setShowAccount(false);
            }
        }
        document.addEventListener("pointerdown", closeOutside);
        return () => document.removeEventListener("pointerdown", closeOutside);
    }, [showAccount]);

    const { profile, userRole, defaultUserName } = HEADER_CONFIG[role];
    const displayName = accountName?.trim() || (role === "company" && localStorage.getItem("accountEmail")) || getLoginName() || defaultUserName;
    const currentPage = [...detailPages, ...navigation[role]].find(
        (item) => matchPath(item.path, pathname)
    );
    const pageTitle = matchPath(profile.path, pathname)
        ? (role === "company" ? "Hồ sơ nhà tuyển dụng" : profile.title)
        : currentPage?.label;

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
            <nav
                className={styles.breadcrumb}
                aria-label="Đường dẫn điều hướng"
            >
                <span>{userRole}</span>
                {pageTitle && (
                    <>
                        <span aria-hidden="true">/</span>
                        <strong
                            aria-current="page"
                            title={pageTitle}
                        >
                            {pageTitle}
                        </strong>
                    </>
                )}
            </nav>
            <div className={styles.headerRight}>
                <span className={styles.language} title="Tiếng Việt">VI</span>
                {role === "company" && (
                    <button type="button" className={styles.helpButton} title="Trợ giúp" onClick={() => setShowHelp(true)}>
                        <CircleHelp size={20} />
                    </button>
                )}
                <button
                    type="button"
                    className={styles.iconButton}
                    title="Thông báo"
                    onClick={() => {
                        setShowAccount(false);
                        setShowNotifications(true);
                    }}
                >
                    <Bell size={20} />
                </button>

                <div
                    className={styles.accountArea}
                    ref={accountArea}
                    onBlur={(event) => {
                        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                            setShowAccount(false);
                        }
                    }}
                    onKeyDown={(event) => {
                        if (event.key !== "Escape" || !showAccount) return;
                        event.preventDefault();
                        setShowAccount(false);
                        accountButton.current?.focus();
                    }}
                >
                    <button
                        type="button"
                        ref={accountButton}
                        className={role === "company" ? styles.companyAccount : styles.avatarButton}
                        onClick={(event) => {
                            event.currentTarget.focus({ preventScroll: true });
                            setShowAccount((open) => !open);
                        }}
                        aria-label="Tài khoản"
                        title={displayName}
                        aria-expanded={showAccount}
                        aria-controls={showAccount ? accountPanel : undefined}
                    >
                        {role === "company" && (
                            <span className={styles.accountText}><strong>{displayName}</strong><small>{userRole}</small></span>
                        )}
                        <Avatar
                            key={avatarUrl}
                            name={displayName}
                            src={avatarUrl}
                            className={styles.avatar}
                            size="sm"
                        />
                        {role === "company" && <ChevronDown size={16} aria-hidden="true" />}
                    </button>

                    {showAccount && (
                        <div
                            id={accountPanel}
                            className={`dropdown-panel ${styles.accountDropdown}`}
                        >
                            <div className={styles.accountSummary}>
                                <strong>{displayName}</strong>
                                <span>{userRole}</span>
                            </div>

                            <NavLink
                                to={profile.path}
                                className="dropdown-item"
                                onClick={() => setShowAccount(false)}
                            >
                                <UserRound size={17} />
                                Hồ sơ cá nhân
                            </NavLink>

                            <button
                                type="button"
                                className="dropdown-item"
                                onClick={handleOpenLogoutModal}
                            >
                                <LogOut size={17} />
                                Đăng xuất
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={showHelp} onClose={() => setShowHelp(false)} title="Trợ giúp">
                <p>Vào Quản lý ứng viên để xem hồ sơ đã nộp hoặc đối sánh Git. Trong Lịch phỏng vấn, chọn Xem chi tiết để xem thông tin và đánh giá của từng lịch.</p>
            </Modal>
            <Modal
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
                title="Thông báo"
            >
                <p>Chưa có thông báo để hiển thị.</p>
            </Modal>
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
