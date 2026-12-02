import { CalendarClock } from "lucide-react";
import CompanyPanel, { CompanyPanelTags } from "../company-panel/CompanyPanel";

const interviewSlots = [
    "Thứ Ba · 09:00 – 10:00",
    "Thứ Năm · 14:00 – 15:00",
];

function InterviewSchedule() {
    return (
        <CompanyPanel
            title="Lịch hẹn phỏng vấn"
            icon={<CalendarClock size={20} />}
        >
            <p>Khung giờ phỏng vấn gợi ý · Giờ Việt Nam</p>
            <CompanyPanelTags items={interviewSlots} />
            <h3>Liên kết đặt lịch</h3>
            <p>Chưa có liên kết đặt lịch công khai.</p>
        </CompanyPanel>
    );
}

export default InterviewSchedule;
