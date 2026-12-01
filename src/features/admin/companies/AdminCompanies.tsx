/**
 * features/admin/companies/AdminCompanies.tsx
 * Chỉ chứa giao diện (pure UI) cho trang Duyệt Doanh nghiệp & NTD:
 *   – AdminCompanyTable       : Bảng danh sách doanh nghiệp
 *   – AdminCompanyDetailModal : Modal chi tiết hồ sơ doanh nghiệp
 *   – AdminRejectCompanyModal : Modal nhập lý do từ chối
 *   – AdminCompaniesView      : Giao diện tổng thể nhận dữ liệu & callbacks từ Page
 */
import { Eye, CheckCircle2, XCircle, Building2, FileText, ExternalLink, Info, Search } from "lucide-react";
import { Badge, Button, Input, Modal, Pagination, Spinner, Textarea, Toast } from "../../../components/common";
import type { AdminCompanyItem, CompanyVerificationStatus } from "../../../types/adminTypes";
import { formatDateVi } from "../adminFormatters";
import shared from "../adminShared.module.css";
import styles from "./AdminCompanies.module.css";

export type CompanyFilterStatus = "ALL" | CompanyVerificationStatus;

const STATUS_TABS: { label: string; value: CompanyFilterStatus }[] = [
    { label: "Tất cả",     value: "ALL"      },
    { label: "Chờ duyệt",  value: "PENDING"  },
    { label: "Đã duyệt",   value: "VERIFIED" },
    { label: "Đã từ chối", value: "REJECTED" },
];

function getVerificationBadge(status: CompanyVerificationStatus) {
    const map: Record<CompanyVerificationStatus, { label: string; variant: "warning" | "success" | "danger" }> = {
        PENDING:  { label: "Chờ duyệt", variant: "warning" },
        VERIFIED: { label: "Đã duyệt",  variant: "success" },
        REJECTED: { label: "Từ chối",   variant: "danger"  },
    };
    return map[status];
}

/* ─────────────────────────── AdminCompanyTable ─────────────────────────── */
interface AdminCompanyTableProps {
    companies: AdminCompanyItem[];
    isLoading: boolean;
    isSubmitting: boolean;
    onViewDetail: (company: AdminCompanyItem) => void;
    onApprove: (company: AdminCompanyItem) => void;
    onOpenReject: (company: AdminCompanyItem) => void;
}

export function AdminCompanyTable({
    companies, isLoading, isSubmitting,
    onViewDetail, onApprove, onOpenReject,
}: AdminCompanyTableProps) {
    if (isLoading) {
        return (
            <div className={shared.loadingCenter}>
                <Spinner size="md" label="Đang tải danh sách doanh nghiệp..." />
            </div>
        );
    }

    if (companies.length === 0) {
        return (
            <div className={shared.emptyState}>
                <Building2 size={36} color="#94A3B8" />
                <p>Không có hồ sơ doanh nghiệp nào phù hợp với bộ lọc.</p>
            </div>
        );
    }

    return (
        <div className={shared.tableScroll}>
            <table className={shared.table}>
                <thead>
                    <tr>
                        <th>Doanh nghiệp</th>
                        <th>Mã số thuế (MST)</th>
                        <th>Người đại diện</th>
                        <th>Ngày gửi</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {companies.map((comp) => {
                        const badge = getVerificationBadge(comp.verificationStatus);
                        return (
                            <tr key={comp.companyId}>
                                <td>
                                    <span className={shared.cellPrimary}>{comp.companyName}</span>
                                    <span className={shared.cellSecondary}>{comp.email}</span>
                                </td>
                                <td>
                                    <span className={shared.cellPrimary}>{comp.businessRegistrationNumber}</span>
                                </td>
                                <td>
                                    <span className={shared.cellPrimary}>{comp.legalRepresentative}</span>
                                    <span className={shared.cellSecondary}>{comp.headquartersAddress}</span>
                                </td>
                                <td>{formatDateVi(comp.submittedAt)}</td>
                                <td>
                                    <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                                </td>
                                <td>
                                    <div className={shared.actionGroup}>
                                        <button
                                            type="button"
                                            className={shared.iconActionBtn}
                                            onClick={() => onViewDetail(comp)}
                                        >
                                            <Eye size={14} />
                                            Chi tiết
                                        </button>

                                        {comp.verificationStatus === "PENDING" && (
                                            <>
                                                <button
                                                    type="button"
                                                    className={`${shared.iconActionBtn} ${shared.btnApprove}`}
                                                    disabled={isSubmitting}
                                                    onClick={() => onApprove(comp)}
                                                >
                                                    <CheckCircle2 size={14} />
                                                    Duyệt
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`${shared.iconActionBtn} ${shared.btnReject}`}
                                                    disabled={isSubmitting}
                                                    onClick={() => onOpenReject(comp)}
                                                >
                                                    <XCircle size={14} />
                                                    Từ chối
                                                </button>
                                            </>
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

/* ─────────────────────────── AdminCompanyDetailModal ─────────────────────────── */
interface AdminCompanyDetailModalProps {
    company: AdminCompanyItem | null;
    isSubmitting: boolean;
    onClose: () => void;
    onApprove: (company: AdminCompanyItem) => void;
    onOpenReject: (company: AdminCompanyItem) => void;
}

export function AdminCompanyDetailModal({
    company, isSubmitting, onClose, onApprove, onOpenReject,
}: AdminCompanyDetailModalProps) {
    return (
        <Modal
            isOpen={Boolean(company)}
            onClose={onClose}
            title="Chi tiết hồ sơ doanh nghiệp"
            footer={
                company ? (
                    <div className={shared.modalFooterActions}>
                        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                            Đóng
                        </Button>

                        {company.verificationStatus !== "REJECTED" && (
                            <Button variant="danger" onClick={() => onOpenReject(company)} disabled={isSubmitting}>
                                Từ chối
                            </Button>
                        )}

                        {company.verificationStatus !== "VERIFIED" && (
                            <Button variant="primary" loading={isSubmitting} onClick={() => onApprove(company)}>
                                Duyệt doanh nghiệp
                            </Button>
                        )}
                    </div>
                ) : null
            }
        >
            {company && (
                <>
                    <div className={shared.detailGrid}>
                        <div className={`${shared.detailItem} ${shared.detailItemFull}`}>
                            <span className={shared.detailLabel}>Tên doanh nghiệp</span>
                            <span className={shared.detailValue}>{company.companyName}</span>
                        </div>

                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Mã số thuế / ĐKKD</span>
                            <span className={shared.detailValue}>{company.businessRegistrationNumber}</span>
                        </div>

                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Người đại diện pháp luật</span>
                            <span className={shared.detailValue}>{company.legalRepresentative}</span>
                        </div>

                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Email liên hệ</span>
                            <span className={shared.detailValue}>{company.email}</span>
                        </div>

                        <div className={shared.detailItem}>
                            <span className={shared.detailLabel}>Trạng thái xác minh</span>
                            <Badge variant={getVerificationBadge(company.verificationStatus).variant} size="sm">
                                {getVerificationBadge(company.verificationStatus).label}
                            </Badge>
                        </div>

                        <div className={`${shared.detailItem} ${shared.detailItemFull}`}>
                            <span className={shared.detailLabel}>Địa chỉ trụ sở chính</span>
                            <span className={shared.detailValue}>{company.headquartersAddress}</span>
                        </div>
                    </div>

                    <div className={styles.licenseBox}>
                        <div className={styles.licenseLeft}>
                            <div className={styles.licenseIcon}><FileText size={20} /></div>
                            <div className={styles.licenseMeta}>
                                <strong>{company.licenseFileName || "Giấy phép kinh doanh.pdf"}</strong>
                                <span>Tài liệu đính kèm xác minh pháp lý doanh nghiệp</span>
                            </div>
                        </div>
                        {company.licenseUrl ? (
                            <a href={company.licenseUrl} target="_blank" rel="noreferrer" className={shared.iconActionBtn}>
                                Xem tài liệu
                                <ExternalLink size={14} />
                            </a>
                        ) : (
                            <span className={shared.cellSecondary}>Chưa có link tệp</span>
                        )}
                    </div>

                    {company.verificationStatus === "REJECTED" && company.rejectionReason && (
                        <div className={styles.rejectionBox}>
                            <strong>Lý do từ chối:</strong> {company.rejectionReason}
                        </div>
                    )}
                </>
            )}
        </Modal>
    );
}

/* ─────────────────────────── AdminRejectCompanyModal ─────────────────────────── */
interface AdminRejectCompanyModalProps {
    target: AdminCompanyItem | null;
    rejectionReason: string;
    reasonError: string;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirm: () => void;
    onReasonChange: (value: string) => void;
}

export function AdminRejectCompanyModal({
    target, rejectionReason, reasonError, isSubmitting,
    onClose, onConfirm, onReasonChange,
}: AdminRejectCompanyModalProps) {
    return (
        <Modal
            isOpen={Boolean(target)}
            onClose={onClose}
            title="Từ chối hồ sơ doanh nghiệp"
            footer={
                <div className={shared.modalFooterActions}>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Hủy</Button>
                    <Button variant="danger" loading={isSubmitting} onClick={onConfirm}>
                        Xác nhận từ chối
                    </Button>
                </div>
            }
        >
            {target && (
                <>
                    <p className={styles.confirmText}>
                        Bạn đang từ chối hồ sơ của <strong>{target.companyName}</strong> (MST:{" "}
                        <strong>{target.businessRegistrationNumber}</strong>).
                    </p>
                    <Textarea
                        label="Lý do từ chối *"
                        placeholder="Ví dụ: Giấy phép kinh doanh bị mờ mã số thuế, sai tên người đại diện pháp luật..."
                        rows={4}
                        value={rejectionReason}
                        onChange={(e) => onReasonChange(e.target.value)}
                        error={reasonError}
                    />
                </>
            )}
        </Modal>
    );
}

/* ─────────────────────────── AdminCompaniesView (Pure UI) ─────────────────────────── */
export interface AdminCompaniesViewProps {
    companies: AdminCompanyItem[];
    statusFilter: CompanyFilterStatus;
    keyword: string;
    page: number;
    totalPages: number;
    total: number;
    isMockData: boolean;
    isLoading: boolean;
    isSubmitting: boolean;
    selectedCompany: AdminCompanyItem | null;
    rejectTarget: AdminCompanyItem | null;
    rejectionReason: string;
    reasonError: string;
    toast: { message: string; type: "success" | "error" | "info" } | null;
    onStatusFilterChange: (status: CompanyFilterStatus) => void;
    onKeywordChange: (keyword: string) => void;
    onPageChange: (page: number) => void;
    onSelectCompany: (company: AdminCompanyItem | null) => void;
    onApprove: (company: AdminCompanyItem) => void;
    onOpenReject: (company: AdminCompanyItem) => void;
    onCloseReject: () => void;
    onConfirmReject: () => void;
    onReasonChange: (value: string) => void;
    onCloseToast: () => void;
}

export default function AdminCompaniesView({
    companies,
    statusFilter,
    keyword,
    page,
    totalPages,
    total,
    isMockData,
    isLoading,
    isSubmitting,
    selectedCompany,
    rejectTarget,
    rejectionReason,
    reasonError,
    toast,
    onStatusFilterChange,
    onKeywordChange,
    onPageChange,
    onSelectCompany,
    onApprove,
    onOpenReject,
    onCloseReject,
    onConfirmReject,
    onReasonChange,
    onCloseToast,
}: AdminCompaniesViewProps) {
    return (
        <>
            {toast && <Toast message={toast.message} type={toast.type} onClose={onCloseToast} />}

            <div className={shared.page}>
                <div className={shared.pageHeader}>
                    <div className={shared.pageTitle}>
                        <h1>DUYỆT DOANH NGHIỆP &amp; NHÀ TUYỂN DỤNG</h1>
                        <p>Xem xét giấy phép kinh doanh, mã số thuế và người đại diện pháp luật trước khi cấp phép đăng tin.</p>
                    </div>
                </div>

                {isMockData && (
                    <div className={shared.mockNotice} role="status">
                        <Info size={16} />
                        <span>Đang dùng dữ liệu mô phỏng (chế độ dev) do API <code>/api/v1/admin/companies</code> chưa phản hồi.</span>
                    </div>
                )}

                <div className={shared.toolbarCard}>
                    <div className={shared.tabsRow}>
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                className={`${shared.tabBtn} ${statusFilter === tab.value ? shared.tabBtnActive : ""}`}
                                onClick={() => onStatusFilterChange(tab.value)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <div className={shared.filtersRow}>
                        <div className={shared.searchCol}>
                            <Input
                                placeholder="Tìm theo tên công ty, MST, người đại diện hoặc email..."
                                leftIcon={<Search size={17} />}
                                value={keyword}
                                onChange={(e) => onKeywordChange(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className={shared.tableCard}>
                    {isLoading ? (
                        <div className={shared.loadingCenter}>
                            <Spinner size="md" label="Đang tải danh sách doanh nghiệp..." />
                        </div>
                    ) : (
                        <>
                            <AdminCompanyTable
                                companies={companies}
                                isLoading={false}
                                isSubmitting={isSubmitting}
                                onViewDetail={onSelectCompany}
                                onApprove={onApprove}
                                onOpenReject={onOpenReject}
                            />

                            {companies.length > 0 && (
                                <div className={shared.tableFooter}>
                                    <span>Tổng cộng {total} hồ sơ doanh nghiệp</span>
                                    <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <AdminCompanyDetailModal
                company={selectedCompany}
                isSubmitting={isSubmitting}
                onClose={() => onSelectCompany(null)}
                onApprove={onApprove}
                onOpenReject={onOpenReject}
            />

            <AdminRejectCompanyModal
                target={rejectTarget}
                rejectionReason={rejectionReason}
                reasonError={reasonError}
                isSubmitting={isSubmitting}
                onClose={onCloseReject}
                onConfirm={onConfirmReject}
                onReasonChange={onReasonChange}
            />
        </>
    );
}
