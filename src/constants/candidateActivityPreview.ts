import type { CandidateInterview, InterviewStatus } from "../types/interviewTypes";

const hour = 60 * 60 * 1000;
const localOffset = 7 * hour;
const timeZone = "Asia/Ho_Chi_Minh";
const timeFormat = new Intl.DateTimeFormat("vi-VN", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
});

export const INTERVIEW_STATUS_LABELS: Record<InterviewStatus, string> = {
    upcoming: "Sắp diễn ra",
    completed: "Đã hoàn thành",
    offer: "Đã nhận đề nghị",
    rescheduled: "Đang chờ lịch mới",
};

export function vietnamDateKey(timestamp: number) {
    return new Date(timestamp + localOffset).toISOString().slice(0, 10);
}

export function formatInterviewDate(timestamp: number) {
    return dateFormat.format(timestamp);
}

export function formatInterviewTime({ startsAt, duration }: CandidateInterview) {
    return (
        timeFormat.format(startsAt) +
        " – " +
        timeFormat.format(startsAt + duration * 60_000)
    );
}

function previewInterviews(): CandidateInterview[] {
    const now = Date.now();
    const localDate = new Date(now + localOffset);
    const dateAt = (day: number, hours: number, minutes = 0) =>
        Date.UTC(
            localDate.getUTCFullYear(),
            localDate.getUTCMonth(),
            localDate.getUTCDate() + day,
            hours - 7,
            minutes
        );
    const nextDay = dateAt(0, 14) > now ? 0 : 1;

    return [
        {
            id: "finscale-technical",
            jobId: "preview-golang",
            company: "FinScale Asia",
            position: "Senior Golang Platform Engineer",
            round: "Vòng 2 · Kỹ thuật chuyên sâu",
            startsAt: dateAt(nextDay, 14),
            duration: 60,
            status: "upcoming",
            format: "Google Meet",
            panel: [
                {
                    name: "Đặng Tuấn Kiệt",
                    role: "Trưởng nhóm kỹ thuật",
                    initials: "TK",
                },
                {
                    name: "Võ Ngọc Anh",
                    role: "Nhà tuyển dụng",
                    initials: "NA",
                },
            ],
            notes: "Chuẩn bị môi trường Golang 1.22 trở lên và sơ đồ kiến trúc một hệ thống có lưu lượng đồng thời cao mà bạn từng triển khai.",
            preparation:
                "Ôn lại cách phát hiện deadlock, tối ưu Kafka consumer và triển khai Kubernetes không gián đoạn.",
        },
        {
            id: "sirs-ai-intro",
            jobId: "preview-ai-lead",
            company: "SIRS Enterprise Tech",
            position: "Lead AI Engineer",
            round: "Vòng 1 · Định hướng và năng lực AI",
            startsAt: dateAt(nextDay + 1, 10, 30),
            duration: 45,
            status: "upcoming",
            format: "Google Meet",
            panel: [
                {
                    name: "Nguyễn Minh Quân",
                    role: "Trưởng nhóm tuyển dụng kỹ thuật",
                    initials: "MQ",
                },
            ],
            notes: "Trao đổi về quy trình RAG, các cách đánh giá hệ thống LLM và phương pháp làm việc của nhóm AI Core.",
        },
        {
            id: "venturewave-offer",
            jobId: "preview-fullstack",
            company: "VentureWave Studio",
            position: "Senior Full-stack Developer",
            round: "Vòng 3 · Trao đổi đề nghị tuyển dụng",
            startsAt: dateAt(-4, 15),
            duration: 45,
            status: "offer",
            format: "Google Meet",
            panel: [],
            notes: "Hội đồng đánh giá tốt kinh nghiệm xây dựng sản phẩm và kỹ năng phối hợp. Mức đề nghị minh họa là 75 triệu VNĐ mỗi tháng.",
        },
        {
            id: "cloudnexus-screening",
            jobId: "preview-devops",
            company: "CloudNexus Global",
            position: "Principal DevOps / Cloud Architect",
            round: "Vòng 1 · Sàng lọc kỹ thuật",
            startsAt: dateAt(-8, 9, 30),
            duration: 40,
            status: "completed",
            format: "Trực tuyến",
            panel: [],
            notes: "Đã hoàn thành trao đổi kỹ thuật về CI/CD, vận hành Kubernetes và kiến trúc cloud.",
        },
        {
            id: "nova-rescheduled",
            jobId: "preview-frontend",
            company: "Nova Digital",
            position: "Frontend Engineer (React)",
            round: "Vòng 2 · Live coding",
            startsAt: dateAt(-2, 14),
            duration: 45,
            status: "rescheduled",
            format: "Trực tuyến",
            panel: [],
            notes: "Lịch cũ đã được dời theo yêu cầu ứng viên. Đang chờ xác nhận khung giờ mới.",
        },
    ];
}

export const CANDIDATE_INTERVIEWS_PREVIEW = previewInterviews();

export const CANDIDATE_APPLICATIONS_PREVIEW = [
    {
        jobId: "preview-golang",
        status: "Vòng 2 · Phỏng vấn kỹ thuật",
        color: "blue",
        interviewId: "finscale-technical",
    },
    {
        jobId: "preview-ai-lead",
        status: "Đã xác nhận lịch phỏng vấn",
        color: "blue",
        interviewId: "sirs-ai-intro",
    },
    {
        jobId: "preview-devops",
        status: "Đã qua vòng sàng lọc",
        color: "neutral",
        interviewId: "cloudnexus-screening",
    },
    {
        jobId: "preview-fullstack",
        status: "Đã nhận đề nghị tuyển dụng",
        color: "green",
        interviewId: "venturewave-offer",
    },
] as const;

export const CANDIDATE_RECOMMENDATIONS_PREVIEW = [
    {
        jobId: "preview-backend",
        reason: "Phù hợp nếu bạn có kinh nghiệm thiết kế API và hệ thống dữ liệu.",
    },
    {
        jobId: "preview-frontend",
        reason: "Phù hợp nếu bạn muốn phát triển giao diện sản phẩm bằng React và TypeScript.",
    },
] as const;
