import { ShieldCheck } from "lucide-react";
import CompanyPanel, { CompanyPanelTags } from "../company-panel/CompanyPanel";

function RecruitmentExpertise({ skills }: { skills: string[] }) {
    return (
        <CompanyPanel
            title="Chuyên môn tuyển dụng"
            icon={<ShieldCheck size={20} />}
        >
            <p>{skills.length ? "Kỹ năng yêu cầu trong các tin đang mở." : "Chưa có dữ liệu kỹ năng từ tin tuyển dụng."}</p>
            {skills.length > 0 && <CompanyPanelTags items={skills} />}
        </CompanyPanel>
    );
}

export default RecruitmentExpertise;
