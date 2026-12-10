import { useState } from "react";
import styles from "./CompanyForm.module.css";
import Button from "../../../../components/common/button/Button.tsx";
import Input from "../../../../components/common/input/Input.tsx";
import type { CompanyProfileRequest } from "../../../../types/authTypes";

interface CompanyFormProps {
    onBack?: () => void;
    onSubmit?: (data: CompanyProfileRequest) => Promise<void>;
    isLoading?: boolean;
    collectContactEmail?: boolean;
}

const CompanyForm = ({
    onSubmit,
    isLoading: externalLoading = false,
    collectContactEmail = false,
}: CompanyFormProps) => {
    const [internalLoading, setInternalLoading] = useState(false);
    const isLoading = externalLoading || internalLoading;

    const [companyName, setCompanyName] = useState("");
    const [address, setAddress] = useState("");
    const [businessId, setBusinessId] = useState("");
    const [representative, setRepresentative] = useState("");
    const [contactEmail, setContactEmail] = useState("");

    const [errors, setErrors] = useState({
        companyName: "",
        address: "",
        businessId: "",
        representative: "",
    });

    const handleCompleteRegister = async () => {
        if (isLoading) return;

        const newErrors = {
            companyName: "",
            address: "",
            businessId: "",
            representative: "",
        };

        if (!companyName.trim()) {
            newErrors.companyName = "Vui lòng nhập tên doanh nghiệp";
        }

        if (!address.trim()) {
            newErrors.address = "Vui lòng nhập địa chỉ trụ sở";
        }

        if (!businessId.trim()) {
            newErrors.businessId = "Vui lòng nhập mã số doanh nghiệp";
        } else if (!/^\d{10}(\d{3})?$/.test(businessId.trim())) {
            newErrors.businessId = "Mã số doanh nghiệp phải gồm 10 hoặc 13 chữ số";
        }

        if (!representative.trim()) {
            newErrors.representative = "Vui lòng nhập tên người đại diện";
        }

        setErrors(newErrors);

        if (
            newErrors.companyName ||
            newErrors.address ||
            newErrors.businessId ||
            newErrors.representative
        ) {
            return;
        }

        if (onSubmit) {
            try {
                setInternalLoading(true);
                await onSubmit({
                    companyName: companyName.trim(),
                    headquartersAddress: address.trim(),
                    businessRegistrationNumber: businessId.trim(),
                    legalRepresentative: representative.trim(),
                    contactEmail: collectContactEmail ? contactEmail.trim() : undefined,
                });
            } finally {
                setInternalLoading(false);
            }
        }
    };

    return (
        <div className={styles.companyForm}>
            <div className={styles.heading}>
                <h2>ĐĂNG KÝ DOANH NGHIỆP</h2>
                <p>Quản trị viên sẽ duyệt hồ sơ trước khi bạn có thể sử dụng tính năng tuyển dụng.</p>
            </div>

            <form onSubmit={(event) => {
                event.preventDefault();
                void handleCompleteRegister();
            }}>
                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Tên doanh nghiệp"
                        placeholder="Nhập tên doanh nghiệp của bạn"
                        value={companyName}
                        onChange={(e) => {
                            setCompanyName(e.target.value);
                            setErrors((prev) => ({
                                ...prev,
                                companyName: "",
                            }));
                        }}
                        error={errors.companyName}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Địa chỉ trụ sở"
                        placeholder="Nhập địa chỉ doanh nghiệp"
                        value={address}
                        onChange={(e) => {
                            setAddress(e.target.value);
                            setErrors((prev) => ({
                                ...prev,
                                address: "",
                            }));
                        }}
                        error={errors.address}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Mã số doanh nghiệp"
                        placeholder="Nhập mã số doanh nghiệp"
                        value={businessId}
                        onChange={(e) => {
                            setBusinessId(e.target.value);
                            setErrors((prev) => ({
                                ...prev,
                                businessId: "",
                            }));
                        }}
                        error={errors.businessId}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="text"
                        label="Người đại diện theo pháp luật"
                        placeholder="Nhập tên người đại diện"
                        value={representative}
                        onChange={(e) => {
                            setRepresentative(e.target.value);
                            setErrors((prev) => ({
                                ...prev,
                                representative: "",
                            }));
                        }}
                        error={errors.representative}
                    />
                </div>

                {collectContactEmail && (
                    <div className={styles.formGroup}>
                        <Input
                            type="email"
                            autoComplete="email"
                            label="Email nhận kết quả duyệt"
                            value={contactEmail}
                            onChange={(event) => setContactEmail(event.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>
                )}

                <Button
                    type="submit"
                    variant="primary"
                    className={styles.submitButton}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            Đang đăng ký...
                        </>
                    ) : (
                        "Gửi hồ sơ đăng ký"
                    )}
                </Button>
            </form>
        </div>
    );
};

export default CompanyForm;
