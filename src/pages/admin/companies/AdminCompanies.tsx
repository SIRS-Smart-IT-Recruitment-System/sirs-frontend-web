import { useCallback, useEffect, useState } from "react";

import MainLayout from "../../../layouts/templates/main-layout/MainLayout";
import AdminCompaniesView, { type CompanyFilterStatus } from "../../../features/admin/companies/AdminCompanies";
import { adminService } from "../../../services/adminService";
import type { AdminCompanyItem } from "../../../types/adminTypes";

export default function AdminCompanies() {
    const [companies,       setCompanies]       = useState<AdminCompanyItem[]>([]);
    const [statusFilter,    setStatusFilter]    = useState<CompanyFilterStatus>("ALL");
    const [keyword,         setKeyword]         = useState("");
    const [page,            setPage]            = useState(1);
    const [totalPages,      setTotalPages]      = useState(1);
    const [total,           setTotal]           = useState(0);
    const [isMockData,      setIsMockData]      = useState(false);
    const [isLoading,       setIsLoading]       = useState(true);
    const [isSubmitting,    setIsSubmitting]    = useState(false);

    const [selectedCompany, setSelectedCompany] = useState<AdminCompanyItem | null>(null);
    const [rejectTarget,    setRejectTarget]    = useState<AdminCompanyItem | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [reasonError,     setReasonError]     = useState("");

    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

    const loadCompanies = useCallback(async () => {
        try {
            setIsLoading(true);
            const result = await adminService.getCompanies({ status: statusFilter, keyword, page, pageSize: 8 });
            setCompanies(result.items);
            setTotalPages(result.totalPages);
            setTotal(result.total);
            setIsMockData(Boolean(result.isMockData));
        } catch (err) {
            console.error("Lỗi tải danh sách doanh nghiệp:", err);
            setToast({ message: "Không thể tải danh sách doanh nghiệp.", type: "error" });
        } finally {
            setIsLoading(false);
        }
    }, [keyword, page, statusFilter]);

    useEffect(() => {
        loadCompanies();
    }, [loadCompanies]);

    const handleApprove = async (company: AdminCompanyItem) => {
        try {
            setIsSubmitting(true);
            await adminService.verifyCompany(company.companyId, "VERIFIED");
            setToast({ message: `Đã duyệt hồ sơ doanh nghiệp "${company.companyName}".`, type: "success" });
            setSelectedCompany(null);
            await loadCompanies();
        } catch (err) {
            console.error("Lỗi duyệt doanh nghiệp:", err);
            setToast({ message: "Duyệt doanh nghiệp thất bại.", type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const openRejectModal = (company: AdminCompanyItem) => {
        setRejectTarget(company);
        setRejectionReason("");
        setReasonError("");
    };

    const handleConfirmReject = async () => {
        if (!rejectTarget) return;
        const trimmed = rejectionReason.trim();
        if (!trimmed) {
            setReasonError("Vui lòng nhập lý do từ chối để doanh nghiệp bổ sung hồ sơ.");
            return;
        }
        try {
            setIsSubmitting(true);
            await adminService.verifyCompany(rejectTarget.companyId, "REJECTED", trimmed);
            setToast({ message: `Đã từ chối hồ sơ "${rejectTarget.companyName}".`, type: "info" });
            setRejectTarget(null);
            setSelectedCompany(null);
            await loadCompanies();
        } catch (err) {
            console.error("Lỗi từ chối doanh nghiệp:", err);
            setToast({ message: "Từ chối doanh nghiệp thất bại.", type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainLayout role="admin" userName="Quản trị viên" userRole="Admin">
            <AdminCompaniesView
                companies={companies}
                statusFilter={statusFilter}
                keyword={keyword}
                page={page}
                totalPages={totalPages}
                total={total}
                isMockData={isMockData}
                isLoading={isLoading}
                isSubmitting={isSubmitting}
                selectedCompany={selectedCompany}
                rejectTarget={rejectTarget}
                rejectionReason={rejectionReason}
                reasonError={reasonError}
                toast={toast}
                onStatusFilterChange={(status) => { setStatusFilter(status); setPage(1); }}
                onKeywordChange={(value) => { setKeyword(value); setPage(1); }}
                onPageChange={setPage}
                onSelectCompany={setSelectedCompany}
                onApprove={handleApprove}
                onOpenReject={openRejectModal}
                onCloseReject={() => setRejectTarget(null)}
                onConfirmReject={handleConfirmReject}
                onReasonChange={(value) => { setRejectionReason(value); setReasonError(""); }}
                onCloseToast={() => setToast(null)}
            />
        </MainLayout>
    );
}
