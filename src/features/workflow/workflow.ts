import { useEffect, useState } from "react";
import api, { apiErrorMessage } from "../../services/api";
import type { CalendarStatus } from "../../types/interviewTypes";

export const stages = {
    SUBMITTED: "Chờ duyệt", REVIEWING: "Đang xem xét", SHORTLISTED: "Đã duyệt CV",
    INTERVIEW_SCHEDULED: "Đã xếp lịch", INTERVIEWED: "Đã phỏng vấn", ACCEPTED: "Được nhận",
    REJECTED: "Đã từ chối", WITHDRAWN: "Đã rút",
};
export type Stage = keyof typeof stages;
export interface Submission {
    id: string; job_id: string; title: string; company: string; candidate_id: string;
    skills?: import("./insights").Skills | null;
    rejection_reason?: string | null; internal_note?: string | null; interviewed?: boolean; shortlisted?: boolean;
    git_score?: number | null; git_analyzed_at?: string | null; git_recovered?: boolean | null;
    name: string; status: Stage; submitted_at: string; updated_at: string;
}
export interface Meeting {
    id: string; application_id: string; job_id: string; title: string; company: string;
    candidate_name: string; interviewer_email: string; starts_at: string; ends_at: string;
    location: string; round: string; self_assigned?: boolean; score?: number; comments?: string; submitted_at?: string;
    status: "SCHEDULED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED" | "DRAFT";
    calendar_status?: CalendarStatus | null; calendar_error?: string; pending_transition?: boolean; sync_error?: string;
}

export function useRows<T>(path: string, refresh = 0, pollDelay?: (rows: T[]) => number | undefined) {
    const [attempt, setAttempt] = useState(0);
    const key = [path, refresh, attempt].join("/");
    const [result, setResult] = useState<{ key: string; rows: T[]; error: string }>();
    useEffect(() => {
        if (!path) return;
        const controller = new AbortController();
        const { signal } = controller;
        let timer: number | undefined;
        function load() {
            api.get<T[]>("/api/v1/" + path, { signal }).then(({ data }) => {
                if (!Array.isArray(data)) throw new Error("Dữ liệu trả về không hợp lệ.");
                if (signal.aborted) return;
                setResult({ key, rows: data, error: "" });
                const delay = pollDelay?.(data);
                if (delay) timer = window.setTimeout(load, delay);
            }).catch(e => {
                if (signal.aborted) return;
                if (timer !== undefined) {
                    timer = window.setTimeout(load, 60000);
                    return;
                }
                setResult({ key, rows: [], error: apiErrorMessage(e, "Không tải được dữ liệu. Vui lòng thử lại.") });
            });
        }
        load();
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [path, key, pollDelay]);
    const current = result?.key === key ? result : undefined;
    return { rows: current?.rows ?? [], error: current?.error ?? "", loading: !!path && !current,
        reload: () => setAttempt(n => n + 1) };
}
export function localTime(raw: string) {
    const date = new Date(raw);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export const dateTime = (raw: string) => new Date(raw).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
