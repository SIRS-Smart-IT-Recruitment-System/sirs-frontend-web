import { interviewDateTime } from "./interviewTime";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/common";
import { ROUTES } from "../../routers/routePaths";
import api, { apiErrorMessage } from "../../services/api";
import { Surface } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import { dateTime, stages, type Meeting, type Submission } from "./workflow";
import { skillSummary } from "./insights";
import { meetingLabels } from "./agendaDates";
import s from "./Applications.module.css";
import w from "./Workflow.module.css";

export function PrivateNote({ item, onSaved }: { item: Submission; onSaved: (note: string) => void }) {
    const saved = item.internal_note || "";
    const [value, setValue] = useState(saved);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    async function save() {
        setBusy(true);
        setError("");
        try {
            const text = value.trim();
            await api.put("/api/v1/applications/" + item.id + "/note", { text });
            setValue(text);
            onSaved(text);
            setSuccess(true);
        } catch (e) {
            setError(apiErrorMessage(e, "Chưa lưu được ghi chú. Hãy thử lại."));
        } finally { setBusy(false); }
    }
    return <section className={s.private}>
        <div className={w.form}>
            <label>Ghi chú nội bộ
                <textarea maxLength={4000} placeholder="Điểm cần trao đổi thêm ở vòng sau…" disabled={busy}
                    value={value} onChange={e => { setValue(e.target.value); setSuccess(false); }} />
            </label>
        </div>
        <div className={s.tools}>
            <span className={w.note} role="status">{success ? "Đã lưu. " : ""}Chỉ bạn xem được ghi chú này.</span>
            <Button variant="outline" loading={busy} disabled={value.trim() === saved} onClick={save}>Lưu ghi chú</Button>
        </div>
        {error && <p role="alert" className={w.error}>{error}</p>}
    </section>;
}

export function Rounds({ meetings }: { meetings: Meeting[] }) {
    if (!meetings.length) return null;
    return <section className={s.rounds}>
        <strong>Các vòng phỏng vấn</strong>
        {meetings.map(m => <Link key={m.id} to={ROUTES.RECRUITER.INTERVIEWS + "?detail=" + m.id}>
            <span>{m.round} · {interviewDateTime(m.starts_at)}</span>
            <b>{m.score != null ? m.score + "/10" : meetingLabels[m.status]}</b>
        </Link>)}
    </section>;
}

export function Compare({ items, meetings, message, close, open }: {
    items: Submission[]; meetings: Meeting[]; message: string; close: () => void; open: (id: string) => void;
}) {
    return <Surface title="So sánh hồ sơ ứng tuyển" onClose={close}>
        <div className={s.comparison} tabIndex={0} role="region" aria-label="Bảng so sánh">
            <table>
                <thead><tr><th>Ứng viên</th>{items.map(a => <th key={a.id} scope="col">
                    <button type="button" onClick={() => open(a.id)}>{a.name || "Xem hồ sơ"}</button></th>)}</tr></thead>
                <tbody>
                    <tr><th scope="row">Vị trí</th>{items.map(a => <td key={a.id}>{a.title}</td>)}</tr>
                    <tr><th scope="row">Trạng thái</th>{items.map(a => <td key={a.id}>{stages[a.status]}</td>)}</tr>
                    <tr><th scope="row">Kỹ năng khớp</th>{items.map(a => <td key={a.id}>{a.skills?.required?.length && Array.isArray(a.skills.matched) ?
                        <><strong>{skillSummary(a.skills)}</strong><div>{a.skills.matched.join(", ")}</div></> : "Chưa chia sẻ"}</td>)}</tr>
                    <tr><th scope="row">Điểm Git</th>{items.map(a => <td key={a.id}>{a.git_score == null ? "Chưa có dữ liệu" :
                        <><strong>{a.git_score.toLocaleString("vi-VN")} / 100</strong>
                            {a.git_analyzed_at && <div>{dateTime(a.git_analyzed_at)}</div>}</>}</td>)}</tr>
                    <tr><th scope="row">Phỏng vấn</th>{items.map(a => {
                        const rounds = meetings.filter(m => m.application_id === a.id && m.status !== "CANCELLED");
                        return <td key={a.id}>{message || (rounds.length ? rounds.map(m => <div key={m.id}>
                            {m.round} · {m.score == null ? meetingLabels[m.status] : m.score + "/10"}
                        </div>) : "Chưa có lịch")}</td>;
                    })}</tr>
                    <tr><th scope="row">Ngày nộp</th>{items.map(a => <td key={a.id}>{dateTime(a.submitted_at)}</td>)}</tr>
                </tbody>
            </table>
        </div>
        <p className={w.note}>Kỹ năng do ứng viên khai báo. Điểm Git phản ánh các kho mã trong từng báo cáo. Chọn tên để xem hồ sơ.</p>
    </Surface>;
}
