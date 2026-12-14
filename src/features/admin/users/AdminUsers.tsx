/**
 * features/admin/users/AdminUsers.tsx
 * Chỉ chứa giao diện (pure UI) cho trang Quản lý Người dùng:
 *   – AdminUserTable       : Bảng danh sách người dùng
 *   – AdminUserDetailModal : Modal thông tin chi tiết tài khoản
 *   – AdminUserActionModal : Modal xác nhận Khóa / Mở khóa tài khoản
 *   – AdminUsersView       : Giao diện tổng thể nhận dữ liệu & callbacks từ Page
 */
import { Eye, Lock, Unlock, Users, Search } from "lucide-react";
import { Avatar, Badge, Button, Dropdown, Input, Modal, Pagination, Spinner, Textarea, Toast } from "../../../components/common";
import type { AdminManagedRole, AdminUserItem, UserAccountStatus } from "../../../types/adminTypes";
import { formatDateVi } from "../adminFormatters";
import shared from "../adminShared.module.css";
import styles from "./AdminUsers.module.css";

const ROLE_OPTIONS: { label: string; value: AdminManagedRole | "ALL" }[] = [
    { label: "Người phỏng vấn", value: "INTERVIEW" },
    { label: "Chờ duyệt doanh nghiệp", value: "RECRUITER_APPLICANT" },
    { label: "Tất cả vai trò",             value: "ALL"       },
    { label: "Ứng viên (Candidate)",       value: "CANDIDATE" },
    { label: "Nhà tuyển dụng (Recruiter)", value: "RECRUITER" },
];

const STATUS_OPTIONS: { label: string; value: UserAccountStatus | "ALL" }[] = [
    { label: "Tất cả trạng thái", value: "ALL"    },
    { label: "Đang hoạt động",    value: "ACTIVE" },
    { label: "Đã khóa",           value: "LOCKED" },
];

function getRoleBadge(role: AdminManagedRole) {
    if (role === "INTERVIEW") return { label: "Người phỏng vấn", variant: "info" as const };
    if (role === "RECRUITER_APPLICANT") return { label: "Đăng ký tuyển dụng", variant: "primary" as const };
    return role === "RECRUITER"
        ? { label: "Nhà tuyển dụng", variant: "info" as const }
        : { label: "Ứng viên",       variant: "primary" as const };
}

function getUserStatusBadge(status: UserAccountStatus) {
    return status === "ACTIVE"
        ? { label: "Hoạt động", variant: "success" as const }
        : { label: "Đã khóa",   variant: "danger"  as const };
}

/* ─────────────────────────── AdminUserTable ─────────────────────────── */
interface AdminUserTableProps {
    users: AdminUserItem[];
    isLoading: boolean;
    isSubmitting: boolean;
    onViewDetail: (user: AdminUserItem) => void;
    onOpenAction: (user: AdminUserItem, action: "LOCK" | "UNLOCK") => void;
}

export function AdminUserTable({
    users, isLoading, isSubmitting, onViewDetail, onOpenAction,
}: AdminUserTableProps) {
    if (isLoading) {
        return (
            <div className={shared.loadingCenter}>
                <Spinner size="md" label="Đang tải danh sách người dùng..." />
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className={shared.emptyState}>
                <Users size={36} color="var(--color-text-muted)" />
                <p>Không tìm thấy tài khoản người dùng nào phù hợp.</p>
            </div>
        );
    }

    return (
        <div className={shared.tableScroll}>
            <table className={shared.table}>
                <thead>
                    <tr>
                        <th>Người dùng</th>
                        <th>Vai trò</th>
                        <th>Ngày tạo</th>
                        <th>Đăng nhập gần nhất</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => {
                        const roleBadge   = getRoleBadge(user.role);
                        const statusBadge = getUserStatusBadge(user.status);

                        return (
                            <tr key={user.userId}>
                                <td>
                                    <div className={styles.userCell}>
                                        <Avatar src={user.avatarUrl} name={user.fullName} size="sm" />
                                        <div>
                                            <span className={shared.cellPrimary}>{user.fullName}</span>
                                            <span className={shared.cellSecondary}>{user.email}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <Badge variant={roleBadge.variant} size="sm">{roleBadge.label}</Badge>
                                </td>
                                <td>{formatDateVi(user.createdAt)}</td>
                                <td>{formatDateVi(user.lastLoginAt)}</td>
                                <td>
                                    <Badge variant={statusBadge.variant} size="sm">{statusBadge.label}</Badge>
                                </td>
                                <td>
                                    <div className={shared.actionGroup}>
                                        <button
                                            type="button"
                                            className={shared.iconActionBtn}
                                            onClick={() => onViewDetail(user)}
                                        >
                                            <Eye size={14} />
                                            Chi tiết
                                        </button>

                                        {user.status === "ACTIVE" ? (
                                            <button
                                                type="button"
                                                className={`${shared.iconActionBtn} ${shared.btnReject}`}
                                                disabled={isSubmitting}
                                                onClick={() => onOpenAction(user, "LOCK")}
                                            >
                                                <Lock size={14} />
                                                Khóa
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className={`${shared.iconActionBtn} ${shared.btnApprove}`}
                                                disabled={isSubmitting}
                                                onClick={() => onOpenAction(user, "UNLOCK")}
                                            >
                                                <Unlock size={14} />
                                                Mở khóa
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/* ─────────────────────────── AdminUserDetailModal ─────────────────────────── */
interface AdminUserDetailModalProps {
    onChangeRole: (user: AdminUserItem) => void;
    user: AdminUserItem | null;
    onClose: () => void;
    onOpenAction: (user: AdminUserItem, action: "LOCK" | "UNLOCK") => void;
}

export function AdminUserDetailModal({ onChangeRole, user, onClose, onOpenAction }: AdminUserDetailModalProps) {
    return (
        <Modal
            isOpen={Boolean(user)}
            onClose={onClose}
            title="Thông tin tài khoản người dùng"
            footer={
                user ? (
                    <div className={shared.modalFooterActions}>
                        <Button variant="outline" onClick={onClose}>Đóng</Button>
                        {user.status === "ACTIVE" && ["CANDIDATE","INTERVIEW"].includes(user.role) &&
                            <Button onClick={() => onChangeRole(user)}>{user.role === "INTERVIEW" ? "Chuyển thành ứng viên" : "Chuyển thành người phỏng vấn"}</Button>}
                        {user.status === "ACTIVE" ? (
                            <Button variant="danger" onClick={() => onOpenAction(user, "LOCK")}>
                                Khóa tài khoản
                            </Button>
                        ) : (
                            <Button variant="primary" onClick={() => onOpenAction(user, "UNLOCK")}>
                                Mở khóa tài khoản
                            </Button>
                        )}
                    </div>
                ) : null
            }
        >
            {user && (
                <>
                    <div className={shared.detailGrid}>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Họ tên / Tên hiển thị</span>
                            <span className={shared.detailValue}>{user.fullName}</span>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Email</span>
                            <span className={shared.detailValue}>{user.email}</span>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Vai trò</span>
                            <Badge variant={getRoleBadge(user.role).variant} size="sm">
                                {getRoleBadge(user.role).label}
                            </Badge>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Trạng thái</span>
                            <Badge variant={getUserStatusBadge(user.status).variant} size="sm">
                                {getUserStatusBadge(user.status).label}
                            </Badge>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Ngày tham gia</span>
                            <span className={shared.detailValue}>{formatDateVi(user.createdAt)}</span>
                        </div>
                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Đăng nhập gần nhất</span>
                            <span className={shared.detailValue}>{formatDateVi(user.lastLoginAt)}</span>
                        </div>
                    </div>

                    {user.status === "LOCKED" && user.lockReason && (
                        <div className={styles.lockReasonBox}>
                            <strong>Lý do đang khóa:</strong> {user.lockReason}
                        </div>
                    )}
                </>
            )}
        </Modal>
    );
}

/* ─────────────────────────── AdminUserActionModal ─────────────────────────── */
interface AdminUserActionModalProps {
    target: { user: AdminUserItem; action: "LOCK" | "UNLOCK" } | null;
    lockReason: string;
    reasonError: string;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirm: () => void;
    onReasonChange: (value: string) => void;
}

export function AdminUserActionModal({
    target, lockReason, reasonError, isSubmitting,
    onClose, onConfirm, onReasonChange,
}: AdminUserActionModalProps) {
    return (
        <Modal
            isOpen={Boolean(target)}
            onClose={onClose}
            title={target?.action === "LOCK" ? "Khóa tài khoản vi phạm" : "Mở khóa tài khoản"}
            footer={
                <div className={shared.modalFooterActions}>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Hủy</Button>
                    <Button
                        variant={target?.action === "LOCK" ? "danger" : "primary"}
                        loading={isSubmitting}
                        onClick={onConfirm}
                    >
                        {target?.action === "LOCK" ? "Xác nhận khóa" : "Xác nhận mở khóa"}
                    </Button>
                </div>
            }
        >
            {target && (
                <>
                    {target.action === "LOCK" ? (
                        <>
                            <p className={styles.confirmText}>
                                Tài khoản <strong>{target.user.fullName}</strong> ({target.user.email}) sẽ bị tạm ngưng đăng nhập và sử dụng hệ thống.
                            </p>
                            <Textarea
                                label="Lý do khóa tài khoản *"
                                placeholder="Ví dụ: Gửi CV spam hàng loạt, giả mạo thông tin tuyển dụng..."
                                rows={4}
                                value={lockReason}
                                onChange={(e) => onReasonChange(e.target.value)}
                                error={reasonError}
                            />
                        </>
                    ) : (
                        <>
                            <p className={styles.confirmText}>
                                Bạn có chắc chắn muốn mở khóa cho tài khoản{" "}
                                <strong>{target.user.fullName}</strong> ({target.user.email})?
                            </p>
                            {target.user.lockReason && (
                                <div className={styles.lockReasonBox}>
                                    <strong>Lý do khóa trước đây:</strong> {target.user.lockReason}
                                </div>
                            )}
                        </>
                    )}
                </>
            )}
        </Modal>
    );
}

/* ─────────────────────────── AdminUsersView (Pure UI) ─────────────────────────── */
export interface AdminUsersViewProps {
    onChangeRole: (user: AdminUserItem) => void;
    users: AdminUserItem[];
    roleFilter: AdminManagedRole | "ALL";
    statusFilter: UserAccountStatus | "ALL";
    keyword: string;
    page: number;
    totalPages: number;
    total: number;
    isLoading: boolean;
    isSubmitting: boolean;
    detailUser: AdminUserItem | null;
    actionTarget: { user: AdminUserItem; action: "LOCK" | "UNLOCK" } | null;
    lockReason: string;
    reasonError: string;
    toast: { message: string; type: "success" | "error" | "info" } | null;
    onRoleFilterChange: (role: AdminManagedRole | "ALL") => void;
    onStatusFilterChange: (status: UserAccountStatus | "ALL") => void;
    onKeywordChange: (keyword: string) => void;
    onPageChange: (page: number) => void;
    onSelectUser: (user: AdminUserItem | null) => void;
    onOpenAction: (user: AdminUserItem, action: "LOCK" | "UNLOCK") => void;
    onCloseAction: () => void;
    onConfirmAction: () => void;
    onLockReasonChange: (value: string) => void;
    onCloseToast: () => void;
}

export default function AdminUsersView({
    onChangeRole,
    users,
    roleFilter,
    statusFilter,
    keyword,
    page,
    totalPages,
    total,
    isLoading,
    isSubmitting,
    detailUser,
    actionTarget,
    lockReason,
    reasonError,
    toast,
    onRoleFilterChange,
    onStatusFilterChange,
    onKeywordChange,
    onPageChange,
    onSelectUser,
    onOpenAction,
    onCloseAction,
    onConfirmAction,
    onLockReasonChange,
    onCloseToast,
}: AdminUsersViewProps) {
    return (
        <>
            {toast && <Toast message={toast.message} type={toast.type} onClose={onCloseToast} />}

            <div className={shared.page}>
                <div className={shared.pageHeader}>
                    <div className={shared.pageTitle}>
                        <h1>QUẢN LÝ NGƯỜI DÙNG</h1>
                        <p>Theo dõi tài khoản Candidate &amp; Recruiter, lọc theo vai trò và khóa/mở khóa tài khoản vi phạm chính sách.</p>
                    </div>
                </div>

                <div className={shared.toolbarCard}>
                    <div className={shared.filtersRow}>
                        <div className={shared.searchCol}>
                            <Input
                                label="Tìm kiếm người dùng"
                                placeholder="Nhập tên hoặc email người dùng..."
                                leftIcon={<Search size={17} />}
                                value={keyword}
                                onChange={(e) => onKeywordChange(e.target.value)}
                            />
                        </div>
                        <div className={shared.selectCol}>
                            <Dropdown
                                label="Vai trò"
                                value={roleFilter}
                                onValueChange={(value) => onRoleFilterChange((value || "ALL") as AdminManagedRole | "ALL")}
                                options={ROLE_OPTIONS}
                                placeholder="Chọn vai trò"
                            />
                        </div>
                        <div className={shared.selectCol}>
                            <Dropdown
                                label="Trạng thái"
                                value={statusFilter}
                                onValueChange={(value) => onStatusFilterChange((value || "ALL") as UserAccountStatus | "ALL")}
                                options={STATUS_OPTIONS}
                                placeholder="Chọn trạng thái"
                            />
                        </div>
                    </div>
                </div>

                <div className={shared.tableCard}>
                    {isLoading ? (
                        <div className={shared.loadingCenter}>
                            <Spinner size="md" label="Đang tải danh sách người dùng..." />
                        </div>
                    ) : (
                        <>
                            <AdminUserTable
                                users={users}
                                isLoading={false}
                                isSubmitting={isSubmitting}
                                onViewDetail={onSelectUser}
                                onOpenAction={onOpenAction}
                            />

                            {users.length > 0 && (
                                <div className={shared.tableFooter}>
                                    <span>Tổng cộng {total} tài khoản</span>
                                    <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <AdminUserDetailModal
                onChangeRole={onChangeRole}
                user={detailUser}
                onClose={() => onSelectUser(null)}
                onOpenAction={onOpenAction}
            />

            <AdminUserActionModal
                target={actionTarget}
                lockReason={lockReason}
                reasonError={reasonError}
                isSubmitting={isSubmitting}
                onClose={onCloseAction}
                onConfirm={onConfirmAction}
                onReasonChange={onLockReasonChange}
            />
        </>
    );
}
