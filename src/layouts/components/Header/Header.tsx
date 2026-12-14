import { useEffect, useId, useRef, useState } from "react";
import {
    matchPath,
    NavLink,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { Bell, ChevronDown, GitBranch, UserRound, LogOut } from "lucide-react";

import { ROUTES } from "../../../routers/routePaths.ts";
import { navigation } from "../../../constants/navigation";
import type { SidebarRole } from "../../../constants/navigation.ts";
import { HEADER_CONFIG } from "../../../constants/headerConfig.ts";
import Avatar from "../../../components/common/avatar/Avatar";
import Modal from "../../../components/common/modal/Modal";
import Button from "../../../components/common/button/Button";
import {
    getLoginName,
    getSessionAccountName,
    getSessionAvatarUrl,
    logout,
} from "../../../services/authService";

import styles from "./Header.module.css";
import ResetPasswordModal from "../../../features/auth/reset-password-modal/ResetPasswordModal";
import CandidateNavigation from "./CandidateNavigation";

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
    const { pathname, key } = useLocation();
    const isCandidate = role === "candidate";
    const [showNotifications, setShowNotifications] = useState(false);
    const [showAccount, setShowAccount] = useState(false);
    const accountArea = useRef<HTMLDivElement>(null);
    const accountButton = useRef<HTMLButtonElement>(null);
    const accountPanel = useId();
    const [passwordOpen, setPasswordOpen] = useState(false);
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
    const displayName = accountName?.trim() || getSessionAccountName() || getLoginName() || defaultUserName;
    const resolvedAvatarUrl = avatarUrl?.trim() || getSessionAvatarUrl();
    const currentPage = [...detailPages, ...navigation[role]].find(
        (item) => matchPath(item.path, pathname)
    );
    const pageTitle = matchPath(profile.path, pathname)
        ? profile.title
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
            navigate(ROUTES.HOME, {
                replace: true,
                state: { toastMessage: "Đăng xuất thành công" },
            });
        }
    };

    const handleCancelLogout = () => {
        setShowLogoutModal(false);
    };

    return (
        <header className={isCandidate ? `${styles.header} ${styles.candidateHeader}` : styles.header}>
            {isCandidate ? <CandidateNavigation key={key} /> : <nav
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
            </nav>}
            <div className={styles.headerRight}>
                {!isCandidate && <span className={styles.language} title="Tiếng Việt">VI</span>}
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
                        className={styles.avatarButton}
                        onClick={(event) => {
                            event.currentTarget.focus({ preventScroll: true });
                            setShowAccount((open) => !open);
                        }}
                        aria-label="Tài khoản"
                        title={displayName}
                        aria-expanded={showAccount}
                        aria-controls={showAccount ? accountPanel : undefined}
                    >
                        <Avatar
                            key={resolvedAvatarUrl}
                            name={displayName}
                            src={resolvedAvatarUrl}
                            className={styles.avatar}
                            size="sm"
                        />
                        {isCandidate && (
                            <>
                                <span className={styles.candidateName}>{displayName}</span>
                                <ChevronDown className={styles.accountChevron} size={15} aria-hidden="true" />
                            </>
                        )}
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

                            {isCandidate && (
                                <NavLink
                                    to={ROUTES.CANDIDATE.GIT_VERIFICATION}
                                    className="dropdown-item"
                                    onClick={() => setShowAccount(false)}
                                >
                                    <GitBranch size={17} aria-hidden="true" />
                                    Đánh giá năng lực Git
                                </NavLink>
                            )}

                            <button type="button" className="dropdown-item" onClick={() => { setShowAccount(false); setPasswordOpen(true); }}>Đổi mật khẩu</button>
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

            <Modal
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
                title="Thông báo"
            >
                <p>Chưa có thông báo để hiển thị.</p>
            </Modal>
            <ResetPasswordModal isOpen={passwordOpen} onClose={() => setPasswordOpen(false)} onBack={() => setPasswordOpen(false)} />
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
