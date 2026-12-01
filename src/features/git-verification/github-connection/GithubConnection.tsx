import { useMemo } from "react";
import {
    Check,
    ChevronRight,
    ExternalLink,
    FileText,
    GitFork,
    RefreshCw,
    ShieldCheck,
    Star,
    TrendingUp,
    Unlink,
} from "lucide-react";
import type {
    GithubAccount,
    GithubRepository,
} from "../../../services/gitAnalysisService";
import styles from "./GithubConnection.module.css";

interface GithubConnectionProps {
    account: GithubAccount | null;
    repos: GithubRepository[];
    isConnected: boolean;
    isSyncing: boolean;
    canConnect: boolean;
    onConnect: () => void;
    onSync: () => void;
    onDisconnect: () => void;
    onSelectRepositories: () => void;
}

function GithubConnection({
    account,
    repos,
    isConnected,
    isSyncing,
    canConnect,
    onConnect,
    onSync,
    onDisconnect,
    onSelectRepositories,
}: GithubConnectionProps) {
    const totalStars = useMemo(() => {
        return repos.reduce((acc, r) => acc + (r.starsCount || 0), 0);
    }, [repos]);

    const totalForks = useMemo(() => {
        return repos.reduce((acc, r) => acc + (r.forksCount || 0), 0);
    }, [repos]);

    return (
        <div className={styles.mainGrid}>
            {/* Left Main Card */}
            {isConnected ? (
                <div className={styles.mainConnectedCard}>
                    {/* Decorative Confetti Dots */}
                    <div
                        className={`${styles.confettiDot} ${styles.confetti1}`}
                    />
                    <div
                        className={`${styles.confettiDot} ${styles.confetti2}`}
                    />
                    <div
                        className={`${styles.confettiDot} ${styles.confetti3}`}
                    />
                    <div
                        className={`${styles.confettiDot} ${styles.confetti4}`}
                    />
                    <div
                        className={`${styles.confettiDot} ${styles.confetti5}`}
                    />

                    {/* Central Avatar with Mint Ring & Verified Badge */}
                    <div className={styles.avatarHaloWrap}>
                        <div className={styles.avatarInnerCircle}>
                            <svg
                                height="46"
                                width="46"
                                viewBox="0 0 16 16"
                                fill="currentColor"
                            >
                                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                            </svg>
                        </div>
                        <div className={styles.avatarCheckBadge}>
                            <Check size={16} />
                        </div>
                    </div>

                    <h3 className={styles.connectedHeading}>
                        Tài khoản GitHub đã liên kết thành công!
                    </h3>
                    <p className={styles.connectedSubtext}>
                        Đã tìm thấy <strong>{repos.length} repositories</strong>{" "}
                        trong tài khoản GitHub của bạn. Bạn có thể tiếp hành
                        bước tiếp theo để lựa chọn các dự án muốn đưa vào hồ sơ
                        tuyển dụng.
                    </p>

                    <div className={styles.actionButtonRow}>
                        <button
                            type="button"
                            className={styles.resyncPillBtn}
                            onClick={onSync}
                            disabled={isSyncing}
                        >
                            <RefreshCw
                                size={15}
                                className={isSyncing ? "animate-spin" : ""}
                            />
                            <span>Đồng bộ lại</span>
                        </button>

                        <button
                            type="button"
                            className={styles.nextPillBtn}
                            onClick={onSelectRepositories}
                            disabled={isSyncing || repos.length === 0}
                        >
                            <span>Sang bước chọn Repository</span>
                            <ChevronRight size={16} />
                        </button>

                        <button
                            type="button"
                            className={styles.resyncPillBtn}
                            onClick={onConnect}
                            disabled={isSyncing}
                        >
                            Kết nối lại GitHub
                        </button>

                        <button
                            type="button"
                            className={styles.disconnectPillBtn}
                            onClick={onDisconnect}
                            disabled={isSyncing}
                        >
                            <Unlink size={15} />
                            Huỷ kết nối
                        </button>
                    </div>

                    <div className={styles.securityNoteFooter}>
                        <ShieldCheck size={16} color="#2563EB" />
                        <span>
                            Thông tin của bạn được bảo mật và chỉ sử dụng cho
                            mục đích tuyển dụng.
                        </span>
                    </div>
                </div>
            ) : (
                <div className={styles.unconnectedCard}>
                    <div className={styles.unconnectedLogo}>
                        <svg
                            height="44"
                            width="44"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                        >
                            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                        </svg>
                    </div>

                    <h3 className={styles.connectedHeading}>
                        Kết nối tài khoản GitHub của bạn
                    </h3>
                    <p className={styles.connectedSubtext}>
                        Kết nối để đồng bộ các repository mà GitHub cho phép
                        truy cập. Bạn chọn repository nào sẽ được đưa vào báo cáo.
                    </p>

                    <button
                        type="button"
                        className={styles.oauthDirectBtn}
                        onClick={onConnect}
                        disabled={isSyncing || !canConnect}
                    >
                        <svg
                            height="18"
                            width="18"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                        >
                            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                        </svg>
                        <span>
                            {isSyncing
                                ? "Đang xử lý kết nối..."
                                : "Ủy quyền trực tiếp qua GitHub"}
                        </span>
                    </button>

                    <div className={styles.securityNoteFooter}>
                        <ShieldCheck size={16} color="#2563EB" />
                        <span>
                            Thông tin của bạn được bảo mật và chỉ sử dụng cho
                            mục đích tuyển dụng.
                        </span>
                    </div>
                </div>
            )}

            {/* Right Sidebar Widgets */}
            <div className={styles.sideWidgetsCol}>
                {/* Widget 1: Thông tin tài khoản */}
                <div className={styles.accountWidgetCard}>
                    <div className={styles.accountWidgetHeader}>
                        <span className={styles.accountWidgetTitle}>
                            <TrendingUp size={18} color="#2563EB" />
                            Thông tin tài khoản
                        </span>
                        {account?.profileUrl && (
                            <a
                                href={account.profileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.detailLink}
                            >
                                Chi tiết
                                <ExternalLink size={12} />
                            </a>
                        )}
                    </div>

                    <div className={styles.userProfileRow}>
                        {account?.avatarUrl ? (
                            <img
                                src={account.avatarUrl}
                                alt="Avatar"
                                className={styles.profileAvatar}
                            />
                        ) : (
                            <div className={styles.profileAvatarPlaceholder}>
                                <svg
                                    height="22"
                                    width="22"
                                    viewBox="0 0 16 16"
                                    fill="currentColor"
                                >
                                    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                                </svg>
                            </div>
                        )}

                        <div className={styles.profileInfoText}>
                            <div className={styles.usernameVerified}>
                                <span>
                                    {account?.githubUsername ||
                                        (isConnected
                                            ? "GitHub Candidate"
                                            : "Chưa liên kết")}
                                </span>
                                {isConnected && (
                                    <div className={styles.verifiedCheckIcon}>
                                        <Check size={10} />
                                    </div>
                                )}
                            </div>
                            <span className={styles.userStatusText}>
                                {isConnected ? (
                                    <span
                                        className={styles.userStatusConnected}
                                    >
                                        Đã liên kết • Vừa xong
                                    </span>
                                ) : (
                                    "Sẵn sàng liên kết"
                                )}
                            </span>
                        </div>
                    </div>

                    <div className={styles.statsBoxContainer}>
                        <div className={styles.statColItem}>
                            <FileText
                                size={16}
                                className={styles.statColIcon}
                            />
                            <span className={styles.statColNumber}>
                                {repos.length}
                            </span>
                            <span className={styles.statColLabel}>
                                Repositories
                            </span>
                        </div>

                        <div className={styles.statColItem}>
                            <Star size={16} className={styles.statColIcon} />
                            <span className={styles.statColNumber}>
                                {totalStars}
                            </span>
                            <span className={styles.statColLabel}>Stars</span>
                        </div>

                        <div className={styles.statColItem}>
                            <GitFork size={16} className={styles.statColIcon} />
                            <span className={styles.statColNumber}>
                                {totalForks}
                            </span>
                            <span className={styles.statColLabel}>Forks</span>
                        </div>
                    </div>
                </div>

                {/* Widget 2: Mẹo nhỏ */}
                <div className={styles.proTipCard}>
                    <div className={styles.proTipHeader}>
                        <span style={{ fontSize: 16 }}>💡</span>
                        <span>Mẹo nhỏ</span>
                    </div>

                    <div className={styles.proTipBody}>
                        <p className={styles.proTipText}>
                            Hãy chọn những repository chứa công việc lập trình
                            thực tế và thể hiện rõ năng lực của bạn nhé!
                        </p>

                        {/* Cute Developer Octocat Illustration */}
                        <div className={styles.proTipIllustration}>
                            <svg viewBox="0 0 100 100" width="68" height="68">
                                {/* Desk / Laptop */}
                                <rect
                                    x="15"
                                    y="75"
                                    width="70"
                                    height="6"
                                    rx="3"
                                    fill="#94A3B8"
                                />
                                <path
                                    d="M28 75L35 55H65L72 75H28Z"
                                    fill="#CBD5E1"
                                />
                                <rect
                                    x="36"
                                    y="56"
                                    width="28"
                                    height="17"
                                    rx="2"
                                    fill="#2563EB"
                                />
                                <circle cx="50" cy="64" r="3" fill="#FFFFFF" />
                                {/* Cat face */}
                                <circle cx="50" cy="36" r="22" fill="#0F172A" />
                                {/* Ears */}
                                <path d="M32 25L38 12L46 20Z" fill="#0F172A" />
                                <path d="M68 25L62 12L54 20Z" fill="#0F172A" />
                                {/* Eyes */}
                                <ellipse
                                    cx="43"
                                    cy="35"
                                    rx="3"
                                    ry="5"
                                    fill="#67E8F9"
                                />
                                <ellipse
                                    cx="57"
                                    cy="35"
                                    rx="3"
                                    ry="5"
                                    fill="#67E8F9"
                                />
                                <circle
                                    cx="44"
                                    cy="33"
                                    r="1.5"
                                    fill="#FFFFFF"
                                />
                                <circle
                                    cx="58"
                                    cy="33"
                                    r="1.5"
                                    fill="#FFFFFF"
                                />
                                {/* Paws on keyboard */}
                                <ellipse
                                    cx="38"
                                    cy="74"
                                    rx="4"
                                    ry="3"
                                    fill="#0F172A"
                                />
                                <ellipse
                                    cx="62"
                                    cy="74"
                                    rx="4"
                                    ry="3"
                                    fill="#0F172A"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GithubConnection;
