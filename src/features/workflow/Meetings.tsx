import { useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { useSearchParams } from "react-router-dom";
import { Button } from "../../components/common";
import api, { apiErrorMessage } from "../../services/api";
import { logout } from "../../services/authService";
import { Empty, Surface } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import c from "../company/recruitment/recruitment-ui/Console.module.css";
import s from "../company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import w from "./Workflow.module.css";
import { Documents } from "./Documents";
import { Connect } from "./Integrations";
import { dateTime, localTime, useRows, type Meeting, type Submission } from "./workflow";

const labels = { SCHEDULED: "Đã lên lịch", RESCHEDULED: "Đã đổi lịch", CANCELLED: "Đã hủy", COMPLETED: "Đã đánh giá", DRAFT: "Đang xác nhận" };
export default function Meetings({ interviewer = false }: { interviewer?: boolean }) {
    const [params, setParams] = useSearchParams();
    const [minStart] = useState(() => localTime(new Date().toISOString()));
    const [refresh, setRefresh] = useState(0);
    const { rows, loading, error } = useRows<Meeting>("interviews", refresh);
    const apps = useRows<Submission>(interviewer ? "" : "applications", refresh);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState("");
    const [fail, setFail] = useState("");
    const [filter, setFilter] = useState("");
    const [changing, setChanging] = useState(false);
    const schedule = params.get("schedule");
    const selected = rows.find(m => m.id === params.get("detail") ||
        (schedule === m.application_id && m.status !== "CANCELLED"));
    const available = apps.rows.filter(a => ["SHORTLISTED","INTERVIEW_SCHEDULED"].includes(a.status) &&
        !rows.some(m => m.application_id === a.id && m.status !== "CANCELLED"));
    const planning = !interviewer && ((!selected && schedule && !loading && !apps.loading) || changing);
    const panelists = useRows<string>(planning && !apps.error && (selected || available.length)
        ? "interviews/interviewers" : "");
    const canAssign = !panelists.loading && !panelists.error && panelists.rows.length > 0;
    const myEmail = localStorage.getItem("accountEmail")?.trim().toLowerCase();
    const [choice, setChoice] = useState<string>();
    const assigned = choice ?? selected?.interviewer_email?.trim().toLowerCase();
    const currentEmail = panelists.rows.find(email => email === assigned) ?? "";
    const editable = selected && ["SCHEDULED","RESCHEDULED"].includes(selected.status);
    const visible = rows.filter(m => !filter || filter === m.status);
    useEffect(() => {
        if (!note) return;
        const timer = window.setTimeout(() => setRefresh(n => n + 1), 3500);
        return () => window.clearTimeout(timer);
    }, [note]);
    function close() {
        setParams({});
        setChanging(false);
        setChoice(undefined);
        setFail("");
        panelists.reload();
    }
    async function save(action: "save" | "cancel" | "grade", event?: FormEvent<HTMLFormElement>) {
        event?.preventDefault();
        if (busy || (action === "cancel" && !window.confirm("Hủy buổi phỏng vấn và thông báo cho người tham gia?"))) return;
        const values = event ? Object.fromEntries(new FormData(event.currentTarget)) : {};
        setBusy(true);
        setFail("");
        setNote("");
        try {
            const root = "/api/v1/interviews";
            const detail = root + "/" + selected?.id;
            if (action === "cancel") await api.delete(detail);
            else if (action === "grade") await api.post(detail + "/evaluation", { score: Number(values.score), comments: values.comments });
            else {
                if (!canAssign || !panelists.rows.includes(String(values.interviewerEmail))) {
                    setFail("Hãy chọn người phỏng vấn trong danh sách.");
                    return;
                }
                const body = { ...values, applicationId: selected?.application_id || values.applicationId,
                    start: new Date(String(values.start)).toISOString(), end: new Date(String(values.end)).toISOString() };
                if (Date.parse(body.start) <= Date.now()) { setFail("Hãy chọn giờ bắt đầu sau thời điểm hiện tại."); return; }
                if (body.end <= body.start) { setFail("Giờ kết thúc phải sau giờ bắt đầu."); return; }
                if (selected) await api.put(detail, body);
                else await api.post(root, body);
            }
            close();
            setNote(action === "cancel" ? "Đã hủy lịch." : action === "grade" ? "Đã gửi đánh giá." : selected ? "Đã cập nhật lịch." : "Đã lưu yêu cầu xếp lịch. Hệ thống đang xác nhận hồ sơ.");
            setRefresh(n => n + 1);
        } catch (e) {
            const status = isAxiosError(e) ? e.response?.status : undefined;
            if (action === "save" && status === 422) {
                setChoice("");
                panelists.reload();
                setFail("Người vừa chọn không còn khả dụng. Hãy chọn người phỏng vấn khác.");
            } else if (action === "save" && status === 404) {
                setFail("Không tìm thấy hồ sơ hoặc lịch phỏng vấn. Hãy đóng cửa sổ và tải lại danh sách.");
            } else {
                setFail(apiErrorMessage(e, "Chưa lưu được thay đổi. Vui lòng thử lại sau."));
            }
        }
        finally { setBusy(false); }
    }
    return <div className={interviewer ? w.standalone : undefined}><section className={s.page}>
        <header className={s.heading}><h1>{interviewer ? "Lịch được phân công" : "Lịch phỏng vấn"}</h1>
            <div className={c.tools}>
                <Connect provider="calendar" />
                {interviewer ? <Button onClick={async () => { await logout(); window.location.assign("/login"); }}>Đăng xuất</Button>
                    : <Button onClick={() => setParams({ schedule: "new" })}>Xếp lịch phỏng vấn</Button>}
            </div>
        </header>
        <div className={c.row}>
            <select aria-label="Lọc lịch phỏng vấn" value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="">Tất cả lịch</option>
                {Object.entries(labels).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <Button variant="outline" onClick={() => setRefresh(n => n + 1)}>Tải lại</Button>
        </div>
        {note && <p role="status">{note}</p>}
        {error ? <p role="alert">{error}</p> : loading ? <p role="status">Đang tải lịch…</p>
            : !visible.length ? <Empty title="Chưa có lịch phỏng vấn phù hợp" /> : visible.map(m =>
                <article key={m.id} className={c.record}>
                    <div className={c.body}><div className={c.row}>
                        <h2>{m.candidate_name} · {m.title}</h2><span className={c.pill}>{labels[m.status]}</span>
                    </div><p className={c.strip}>{m.round} · {dateTime(m.starts_at)} – {dateTime(m.ends_at)}</p></div>
                    <footer className={c.foot}><span>{m.location}</span>
                        <Button variant="outline" onClick={() => setParams({ detail: m.id })}>Xem chi tiết</Button>
                    </footer>
                </article>)}
        {(planning || selected) && <Surface title={planning ? "Thông tin phỏng vấn" : selected!.round} onClose={close}>
            {planning ? apps.error ? <p role="alert">{apps.error}</p> : !selected && !available.length ?
                <p>Hãy duyệt CV trong danh sách đơn ứng tuyển trước khi xếp lịch.</p> :
                <form className={w.form} onSubmit={e => save("save",e)}>
                    {selected ? <strong>{selected.candidate_name} · {selected.title}</strong> :
                        <label>Hồ sơ đã duyệt<select name="applicationId" required defaultValue={available.find(a => a.id === schedule)?.id || ""}>
                            <option value="">Chọn hồ sơ</option>
                            {available.map(a => <option key={a.id} value={a.id}>{a.name} · {a.title}</option>)}
                        </select></label>}
                    <label>Vòng phỏng vấn<input name="round" defaultValue={selected?.round || "Phỏng vấn kỹ thuật"} maxLength={150} required /></label>
                    <div className={w.panelists}>
                        <label>Người phỏng vấn
                            <select name="interviewerEmail" required value={currentEmail}
                                disabled={!canAssign || busy} onChange={e => { setChoice(e.target.value); setFail(""); }}>
                                <option value="" disabled>{panelists.loading ? "Đang tải danh sách…" : "Chọn người phỏng vấn"}</option>
                                {panelists.rows.map(email => <option key={email} value={email}>
                                    {email === myEmail ? `Tôi · ${email}` : email}
                                </option>)}
                            </select>
                        </label>
                        {!panelists.loading && !canAssign && <div className={w.note} role="status">
                            {panelists.error ? "Chưa tải được danh sách người phỏng vấn." :
                                "Chưa có người phỏng vấn khả dụng. Tài khoản của bạn cần có email để nhận lịch phỏng vấn."}
                            <button type="button" onClick={panelists.reload}>Tải lại danh sách</button>
                        </div>}
                    </div>
                    <label>Bắt đầu<input type="datetime-local" name="start" required min={minStart} defaultValue={selected && localTime(selected.starts_at)} /></label>
                    <label>Kết thúc<input type="datetime-local" name="end" required defaultValue={selected && localTime(selected.ends_at)} /></label>
                    <label>Địa điểm hoặc liên kết họp<input name="location" defaultValue={selected?.location} required maxLength={500} /></label>
                    <Button loading={busy} disabled={!currentEmail}>Lưu lịch</Button>
                </form>
            : selected && <>
                <h3>{selected.candidate_name} · {selected.title}</h3>
                <p>{dateTime(selected.starts_at)} – {dateTime(selected.ends_at)}</p>
                <p>{selected.location}</p><p>Người phỏng vấn · {selected.interviewer_email}</p>
                {selected.calendar_status && <p>Google Calendar · {selected.calendar_status} {selected.calendar_error}</p>}
                {selected.sync_error && <p role="alert">Chưa đồng bộ được với hồ sơ ứng tuyển.</p>}
                {selected.status !== "CANCELLED" && <Documents key={selected.id} path={"interviews/" + selected.id} name={selected.candidate_name} />}
                {selected.score != null && <section><h3>Kết quả · {selected.score}/10</h3>
                    <p>{selected.comments}</p><small>{selected.submitted_at && dateTime(selected.submitted_at)}</small></section>}
                {editable && !interviewer && <div className={s.actions}>
                    <Button onClick={() => setChanging(true)}>Đổi lịch hoặc phân công</Button>
                    <Button variant="outline" loading={busy} onClick={() => save("cancel")}>Hủy lịch</Button>
                </div>}
                {editable && (interviewer || selected.self_assigned) && <form className={w.form} onSubmit={e => save("grade",e)}>
                    <h3>Đánh giá phỏng vấn</h3>
                    <label>Điểm trên thang 10<input name="score" type="number" step="0.1" min="0" max="10" required /></label>
                    <label>Nhận xét<textarea name="comments" required maxLength={4000} /></label>
                    <small>Bạn có thể gửi đánh giá khi buổi phỏng vấn bắt đầu. Sau khi gửi, bạn không thể sửa điểm và nhận xét.</small>
                    <Button loading={busy}>Gửi đánh giá</Button>
                </form>}
            </>}
            {fail && <p role="alert" className={w.error}>{fail}</p>}
        </Surface>}
    </section></div>;
}
