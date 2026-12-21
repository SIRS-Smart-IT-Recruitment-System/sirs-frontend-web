import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Check, Mail } from "lucide-react";
import { Button } from "../../components/common";
import api, { apiErrorMessage } from "../../services/api";
import { ROUTES } from "../../routers/routePaths";
import { canDecide, remainingRounds, type ProcessStep } from "./rounds";
import { useRows, type Meeting, type Stage, type Submission } from "./workflow";
import s from "./Applications.module.css";
import w from "./Workflow.module.css";

export default function ApplicationDecision({ application, meetings, onUpdated }: { application: Submission; meetings: Meeting[]; onUpdated: () => void }) {
    const [pending, setPending] = useState<Stage>();
    const [message, setMessage] = useState("");
    const [confirm, setConfirm] = useState<"ACCEPTED" | "REJECTED">();
    const [reason, setReason] = useState("");
    const { id, status } = application;
    const eligible = ["SHORTLISTED", "INTERVIEW_SCHEDULED", "INTERVIEWED"].includes(status);
    const process = useRows<ProcessStep>(eligible ? "applications/" + id + "/rounds" : "");
    const remaining = remainingRounds(process.rows, meetings);
    const finalDecision = canDecide(status, process.rows, meetings);
    const canReject = status === "REVIEWING" || finalDecision;

    async function move(next: Stage) {
        if (pending) return;
        setPending(next);
        setMessage("");
        try {
            await api.patch("/api/v1/applications/" + id, { status: next, reason: next === "REJECTED" ? reason.trim() : undefined });
            onUpdated();
        } catch (e) {
            setMessage(apiErrorMessage(e, "Chưa cập nhật được trạng thái. Hãy thử lại."));
        } finally {
            setPending(undefined);
        }
    }

    if (application.rejection_reason) return <section className={w.feedback}>
        <strong>Đã từ chối · Phản hồi cho ứng viên</strong><p>{application.rejection_reason}</p>
    </section>;
    if (["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(status)) return null;
    if ((confirm === "ACCEPTED" && finalDecision) || (confirm === "REJECTED" && canReject)) return <footer className={s.actionArea}>
        {confirm === "ACCEPTED" ? <div className={w.form}>
            <strong>Gửi Offer cho {application.name}?</strong>
            <p className={w.note}>SIRS sẽ ghi nhận trúng tuyển vị trí {application.title} và gửi email thông báo cho ứng viên. Bạn không thể đổi quyết định này sau khi xác nhận.</p>
        </div> : <div className={w.form}>
            <label>Lý do từ chối
                <textarea autoFocus required maxLength={1500} disabled={!!pending} value={reason}
                    onChange={e => setReason(e.target.value)} placeholder="Nêu yêu cầu còn thiếu và gợi ý cải thiện…" />
            </label>
            <p className={w.note}>Ứng viên sẽ thấy nội dung này trong hồ sơ và nhận qua email.</p>
        </div>}
        {message && <p role="alert">{message}</p>}
        <Button variant="outline" disabled={!!pending} onClick={() => { setConfirm(undefined); setMessage(""); }}>Quay lại</Button>
        <Button loading={!!pending} disabled={confirm === "REJECTED" && !reason.trim()} onClick={() => move(confirm)}>
            {confirm === "ACCEPTED" ? "Xác nhận gửi Offer" : "Từ chối và gửi phản hồi"}
        </Button>
    </footer>;
    return <footer className={s.actionArea}>
        {message && <p role="alert">{message}</p>}
        {status === "SUBMITTED" && <Button loading={!!pending} onClick={() => move("REVIEWING")}>Bắt đầu xem xét</Button>}
        {status === "REVIEWING" && <Button loading={!!pending} onClick={() => move("SHORTLISTED")}><Check size={18} /> Duyệt CV</Button>}
        {process.error && <p role="alert">Chưa tải được quy trình. <button type="button" onClick={process.reload}>Thử lại</button></p>}
        {remaining && remaining.length > 0 && <div className={w.note}>
            Chưa xếp lịch · {remaining.join(", ")}
        </div>}
        {finalDecision && <Button disabled={!!pending} onClick={() => setConfirm("ACCEPTED")}><Mail size={18} /> Gửi Offer</Button>}
        {canReject && <Button disabled={!!pending} variant="outline" onClick={() => setConfirm("REJECTED")}>Từ chối</Button>}
        {!pending && eligible && !process.loading && !process.error && remaining?.length !== 0 &&
            <Link className={status === "INTERVIEWED" ? s.secondary : "btn btn-primary"}
                to={ROUTES.RECRUITER.INTERVIEWS + "?schedule=" + id}>
                <CalendarPlus size={18} />{status === "SHORTLISTED" ? "Xếp lịch phỏng vấn" : "Thêm vòng phỏng vấn"}
            </Link>}
    </footer>;
}
