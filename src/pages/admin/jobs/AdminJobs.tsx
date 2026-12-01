import { useCallback, useEffect, useState } from "react";

import MainLayout from "../../../layouts/templates/main-layout/MainLayout";
import AdminJobsView, { type JobFilterStatus } from "../../../features/admin/jobs/AdminJobs";
import { adminService } from "../../../services/adminService";
import type { AdminJobItem } from "../../../types/adminTypes";

export default function AdminJobs() {
    const [jobs,         setJobs]         = useState<AdminJobItem[]>([]);
    const [statusFilter, setStatusFilter] = useState<JobFilterStatus>("ALL");
    const [keyword,      setKeyword]      = useState("");
    const [page,         setPage]         = useState(1);
    const [totalPages,   setTotalPages]   = useState(1);
    const [total,        setTotal]        = useState(0);
    const [isMockData,   setIsMockData]   = useState(false);
    const [isLoading,    setIsLoading]    = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [detailJob,      setDetailJob]      = useState<AdminJobItem | null>(null);
    const [moderateTarget, setModerateTarget] = useState<{ job: AdminJobItem; nextStatus: "HIDDEN" | "REMOVED" } | null>(null);
    const [presetReason,   setPresetReason]   = useState("Spam / đăng trùng lặp nhiều lần");
    const [customReason,   setCustomReason]   = useState("");
    const [reasonError,    setReasonError]    = useState("");

    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

    const loadJobs = useCallback(async () => {
        try {
            setIsLoading(true);
            const result = await adminService.getJobs({ status: statusFilter, keyword, page, pageSize: 8 });
            setJobs(result.items);
            setTotalPages(result.totalPages);
            setTotal(result.total);
            setIsMockData(Boolean(result.isMockData));
        } catch (err) {
            console.error("Lỗi tải danh sách tin tuyển dụng:", err);
            setToast({ message: "Không thể tải danh sách tin tuyển dụng.", type: "error" });
        } finally {
            setIsLoading(false);
        }
    }, [keyword, page, statusFilter]);

    useEffect(() => {
        loadJobs();
    }, [loadJobs]);

    const openModerateModal = (job: AdminJobItem, nextStatus: "HIDDEN" | "REMOVED") => {
        setModerateTarget({ job, nextStatus });
        setPresetReason("Spam / đăng trùng lặp nhiều lần");
        setCustomReason("");
        setReasonError("");
    };

    const handleConfirmModerate = async () => {
        if (!moderateTarget) return;
        const { job, nextStatus } = moderateTarget;
        const finalReason = presetReason === "OTHER"
            ? customReason.trim()
            : customReason.trim() ? `${presetReason}. ${customReason.trim()}` : presetReason;

        if (!finalReason) {
            setReasonError("Vui lòng chọn hoặc nhập lý do xử lý tin tuyển dụng.");
            return;
        }

        try {
            setIsSubmitting(true);
            await adminService.moderateJob(job.jobId, nextStatus, finalReason);
            setToast({
                message: nextStatus === "HIDDEN" ? `Đã ẩn tin "${job.title}".` : `Đã gỡ bỏ tin vi phạm "${job.title}".`,
                type: "info",
            });
            setModerateTarget(null);
            setDetailJob(null);
            await loadJobs();
        } catch (err) {
            console.error("Lỗi kiểm duyệt tin:", err);
            setToast({ message: "Xử lý tin tuyển dụng thất bại.", type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRestoreJob = async (job: AdminJobItem) => {
        try {
            setIsSubmitting(true);
            await adminService.moderateJob(job.jobId, "ACTIVE");
            setToast({ message: `Đã khôi phục hiển thị tin "${job.title}".`, type: "success" });
            setDetailJob(null);
            await loadJobs();
        } catch (err) {
            console.error("Lỗi khôi phục tin:", err);
            setToast({ message: "Khôi phục tin thất bại.", type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainLayout role="admin" userName="Quản trị viên" userRole="Admin">
            <AdminJobsView
                jobs={jobs}
                statusFilter={statusFilter}
                keyword={keyword}
                page={page}
                totalPages={totalPages}
                total={total}
                isMockData={isMockData}
                isLoading={isLoading}
                isSubmitting={isSubmitting}
                detailJob={detailJob}
                moderateTarget={moderateTarget}
                presetReason={presetReason}
                customReason={customReason}
                reasonError={reasonError}
                toast={toast}
                onStatusFilterChange={(status) => { setStatusFilter(status); setPage(1); }}
                onKeywordChange={(value) => { setKeyword(value); setPage(1); }}
                onPageChange={setPage}
                onSelectJob={setDetailJob}
                onOpenModerate={openModerateModal}
                onCloseModerate={() => setModerateTarget(null)}
                onConfirmModerate={handleConfirmModerate}
                onRestoreJob={handleRestoreJob}
                onPresetReasonChange={(value) => { setPresetReason(value); setReasonError(""); }}
                onCustomReasonChange={(value) => { setCustomReason(value); setReasonError(""); }}
                onCloseToast={() => setToast(null)}
            />
        </MainLayout>
    );
}
