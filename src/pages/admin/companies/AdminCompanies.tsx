import { useCallback, useEffect, useState } from "react";

import AdminCompaniesView, { type CompanyFilterStatus } from "../../../features/admin/companies/AdminCompanies";
import { adminService } from "../../../services/adminService";
import { apiErrorMessage } from "../../../services/api";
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
            setToast({ message: apiErrorMessage(err, "Không thể tải danh sách doanh nghiệp."), type: "error" });
        } finally {
            setIsLoading(false);
        }
    }, [keyword, page, statusFilter]);

    useEffect(() => {
        loadCompanies();
    }, [loadCompanies]);

    const handleApprove = async (company: AdminCompanyItem) => {
        if (isSubmitting) return;
        try {
            setIsSubmitting(true);
            await adminService.verifyCompany(company.companyId, "VERIFIED", undefined, isMockData);
            setToast({ message: `Đã duyệt hồ sơ doanh nghiệp "${company.companyName}".${isMockData ? " Thay đổi chỉ lưu trong phiên thử nghiệm." : ""}`, type: "success" });
            setSelectedCompany(null);
            await loadCompanies();
        } catch (err) {
            setToast({ message: apiErrorMessage(err, "Duyệt doanh nghiệp thất bại."), type: "error" });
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
        if (!rejectTarget || isSubmitting) return;
        const trimmed = rejectionReason.trim();
        if (!trimmed) {
            setReasonError("Vui lòng nhập lý do từ chối để doanh nghiệp bổ sung hồ sơ.");
            return;
        }
        try {
            setIsSubmitting(true);
            await adminService.verifyCompany(rejectTarget.companyId, "REJECTED", trimmed, isMockData);
            setToast({ message: `Đã từ chối hồ sơ "${rejectTarget.companyName}".${isMockData ? " Thay đổi chỉ lưu trong phiên thử nghiệm." : ""}`, type: "info" });
            setRejectTarget(null);
            setSelectedCompany(null);
            await loadCompanies();
        } catch (err) {
            setToast({ message: apiErrorMessage(err, "Từ chối doanh nghiệp thất bại."), type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AdminCompaniesView
            companies={companies}
            statusFilter={statusFilter}
            keyword={keyword}
            page={page}
            totalPages={totalPages}
            total={total}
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
    );
}
