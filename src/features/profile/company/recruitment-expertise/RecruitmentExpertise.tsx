import { ShieldCheck } from "lucide-react";
import CompanyPanel, { CompanyPanelTags } from "../company-panel/CompanyPanel";

const specialties = [
    "Backend Java / Go",
    "Cloud & DevOps",
    "AI / ML Engineering",
    "Kiến trúc hệ thống",
    "Tuyển dụng quản lý kỹ thuật",
    "Đánh giá năng lực",
];

function RecruitmentExpertise() {
    return (
        <CompanyPanel
            title="Chuyên môn tuyển dụng"
            icon={<ShieldCheck size={20} />}
        >
            <p>
                Tìm kiếm nhân sự kỹ thuật cấp cao cho đội ngũ sản phẩm và hạ tầng.
                Phối hợp với quản lý kỹ thuật để xây dựng tiêu chí đánh giá,
                phỏng vấn chuyên môn và theo sát ứng viên đến ngày nhận việc.
            </p>
            <CompanyPanelTags items={specialties} />
        </CompanyPanel>
    );
}

export default RecruitmentExpertise;
