import type { Application, Interview, RecruitmentData, SampleStage } from "../../../../types/recruitmentTypes";

export function canChangeInterview(meeting: Interview) {
    return meeting.status !== "Đã hủy" && !meeting.evaluations?.length;
}

export function dayKey(offset = 0) {
    const ict = new Date(Date.now() + 7 * 3600000);
    ict.setUTCDate(ict.getUTCDate() + offset);
    return ict.toISOString().slice(0, 10);
}

export function displayDate(value: string) {
    return value ? value.split("-").reverse().join("/") : "—";
}

export function searchable(value: string) {
    return value.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").trim();
}

export function upcomingInterviews(data: RecruitmentData) {
    return data.interviews
        .filter(
            (item) =>
                item.status !== "Đã hủy" &&
                new Date(item.date + "T" + item.end + ":00+07:00").getTime() > Date.now()
        )
        .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}

export function applicationStage(item: Application, data: RecruitmentData): SampleStage {
    return data.interviews.some((meeting) => meeting.applicationId === item.id && meeting.status !== "Đã hủy")
        ? "Phỏng vấn"
        : item.stage;
}
