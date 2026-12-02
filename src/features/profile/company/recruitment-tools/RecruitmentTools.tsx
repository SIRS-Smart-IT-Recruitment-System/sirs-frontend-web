import {
    CalendarDays,
    GitFork,
    Network,
    UsersRound,
    Video,
} from "lucide-react";
import CompanyPanel, { CompanyPanelRow } from "../company-panel/CompanyPanel";

const tools = [
    {
        name: "Google Calendar",
        detail: "Lịch phỏng vấn",
        icon: CalendarDays,
    },
    {
        name: "Google Meet",
        detail: "Phòng phỏng vấn trực tuyến",
        icon: Video,
    },
    {
        name: "LinkedIn Recruiter",
        detail: "Tìm kiếm ứng viên",
        icon: UsersRound,
    },
    {
        name: "GitHub",
        detail: "Đối chiếu dự án kỹ thuật",
        icon: GitFork,
    },
];

function RecruitmentTools() {
    return (
        <CompanyPanel
            title="Công cụ tuyển dụng"
            icon={<Network size={20} />}
        >
            <ul>
                {tools.map(({ name, detail, icon: Icon }) => (
                    <CompanyPanelRow key={name}>
                        <Icon
                            size={20}
                            aria-hidden="true"
                        />
                        <div>
                            <strong>{name}</strong>
                            <small>{detail}</small>
                        </div>
                    </CompanyPanelRow>
                ))}
            </ul>
        </CompanyPanel>
    );
}

export default RecruitmentTools;
