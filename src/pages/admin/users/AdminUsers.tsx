import { useCallback, useEffect, useState } from "react";

import MainLayout from "../../../layouts/templates/main-layout/MainLayout";
import AdminUsersView from "../../../features/admin/users/AdminUsers";
import { adminService } from "../../../services/adminService";
import type { AdminManagedRole, AdminUserItem, UserAccountStatus } from "../../../types/adminTypes";

export default function AdminUsers() {
    const [users,        setUsers]        = useState<AdminUserItem[]>([]);
    const [roleFilter,   setRoleFilter]   = useState<AdminManagedRole | "ALL">("ALL");
    const [statusFilter, setStatusFilter] = useState<UserAccountStatus | "ALL">("ALL");
    const [keyword,      setKeyword]      = useState("");
    const [page,         setPage]         = useState(1);
    const [totalPages,   setTotalPages]   = useState(1);
    const [total,        setTotal]        = useState(0);
    const [isMockData,   setIsMockData]   = useState(false);
    const [isLoading,    setIsLoading]    = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [detailUser,   setDetailUser]   = useState<AdminUserItem | null>(null);
    const [actionTarget, setActionTarget] = useState<{ user: AdminUserItem; action: "LOCK" | "UNLOCK" } | null>(null);
    const [lockReason,   setLockReason]   = useState("");
    const [reasonError,  setReasonError]  = useState("");

    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

    const loadUsers = useCallback(async () => {
        try {
            setIsLoading(true);
            const result = await adminService.getUsers({ role: roleFilter, status: statusFilter, keyword, page, pageSize: 8 });
            setUsers(result.items);
            setTotalPages(result.totalPages);
            setTotal(result.total);
            setIsMockData(Boolean(result.isMockData));
        } catch (err) {
            console.error("Lỗi tải danh sách người dùng:", err);
            setToast({ message: "Không thể tải danh sách người dùng.", type: "error" });
        } finally {
            setIsLoading(false);
        }
    }, [keyword, page, roleFilter, statusFilter]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const openActionModal = (user: AdminUserItem, action: "LOCK" | "UNLOCK") => {
        setActionTarget({ user, action });
        setLockReason("");
        setReasonError("");
    };

    const handleConfirmAction = async () => {
        if (!actionTarget) return;
        const { user, action } = actionTarget;
        if (action === "LOCK" && !lockReason.trim()) {
            setReasonError("Vui lòng nhập lý do khóa tài khoản vi phạm chính sách.");
            return;
        }
        try {
            setIsSubmitting(true);
            await adminService.updateUserLockStatus(user.userId, action, action === "LOCK" ? lockReason.trim() : undefined);
            setToast({
                message: action === "LOCK" ? `Đã khóa tài khoản ${user.email}.` : `Đã mở khóa tài khoản ${user.email}.`,
                type: action === "LOCK" ? "info" : "success",
            });
            setActionTarget(null);
            setDetailUser(null);
            await loadUsers();
        } catch (err) {
            console.error("Lỗi cập nhật trạng thái tài khoản:", err);
            setToast({ message: "Thao tác thất bại. Vui lòng thử lại.", type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainLayout role="admin" userName="Quản trị viên" userRole="Admin">
            <AdminUsersView
                users={users}
                roleFilter={roleFilter}
                statusFilter={statusFilter}
                keyword={keyword}
                page={page}
                totalPages={totalPages}
                total={total}
                isMockData={isMockData}
                isLoading={isLoading}
                isSubmitting={isSubmitting}
                detailUser={detailUser}
                actionTarget={actionTarget}
                lockReason={lockReason}
                reasonError={reasonError}
                toast={toast}
                onRoleFilterChange={(role) => { setRoleFilter(role); setPage(1); }}
                onStatusFilterChange={(status) => { setStatusFilter(status); setPage(1); }}
                onKeywordChange={(value) => { setKeyword(value); setPage(1); }}
                onPageChange={setPage}
                onSelectUser={setDetailUser}
                onOpenAction={openActionModal}
                onCloseAction={() => setActionTarget(null)}
                onConfirmAction={handleConfirmAction}
                onLockReasonChange={(value) => { setLockReason(value); setReasonError(""); }}
                onCloseToast={() => setToast(null)}
            />
        </MainLayout>
    );
}
