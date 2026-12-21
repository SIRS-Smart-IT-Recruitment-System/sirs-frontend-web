import { remainingRounds, type ProcessStep } from "./rounds";
import { useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { CalendarDays, Plus, UserRound } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button } from "../../components/common";
import api, { apiErrorMessage } from "../../services/api";
import { logout } from "../../services/authService";
import { Surface } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import MeetingAgenda, { MeetingLocation } from "./MeetingAgenda";
import { validatePlans } from "./insights";
import { meetingLabels } from "./agendaDates";
import a from "./MeetingAgenda.module.css";
import s from "../company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import w from "./Workflow.module.css";
import { Documents } from "./Documents";
import ApplicationDecision from "./ApplicationDecision";
import { Connect } from "./Integrations";
import { dateTime, localTime, stages, useRows, type Meeting, type Submission } from "./workflow";

function pendingDelay(rows: Meeting[]) {
    return rows.some(m => m.pending_transition && !m.sync_error) ? 3000 : undefined;
}

function InterviewOutcome({ meeting, rounds, refresh }: { meeting: Meeting; rounds: Meeting[]; refresh: () => void }) {
    // Fetch the application only after Interview has confirmed the transition with Application.
    const pending = rounds.some(m => m.pending_transition || m.sync_error);
    const apps = useRows<Submission>(pending ? "" : "applications");
    const application = apps.rows.find(item => item.id === meeting.application_id);
    if (rounds.some(m => m.sync_error)) return <div role="alert">
        Chưa đồng bộ được kết quả phỏng vấn. <Button variant="outline" onClick={refresh}>Tải lại</Button>
    </div>;
    if (pending || apps.loading) return <p role="status">Đang cập nhật kết quả vào hồ sơ…</p>;
    if (!application || apps.error) return <div role="alert">
        Chưa tải được hồ sơ ứng tuyển. <Button variant="outline" onClick={apps.reload}>Thử lại</Button>
    </div>;
    const upcoming = rounds.filter(m => m.status !== "COMPLETED" && m.status !== "CANCELLED");
    if (application.status === "INTERVIEW_SCHEDULED" || upcoming.length > 0) return <div className={w.note}>
        {upcoming.length ? <p>Chưa thể quyết định tuyển dụng. Các vòng chưa hoàn tất gồm {upcoming.map(m => m.round).join(", ")}.</p>
            : <p>Hồ sơ chưa cập nhật kết quả phỏng vấn. Vui lòng tải lại lịch.</p>}
        <Button variant="outline" onClick={refresh}>Tải lại lịch</Button>
    </div>;
    if (application.status !== "INTERVIEWED") return <section className={w.feedback} role="status">
        <strong>{application.status === "ACCEPTED" ? "Đã xác nhận trúng tuyển" : stages[application.status]}</strong>
        {application.rejection_reason && <p>{application.rejection_reason}</p>}
    </section>;
    return <section>
        <h3>Quyết định tuyển dụng</h3>
        <ApplicationDecision application={application} meetings={rounds} onUpdated={apps.reload} />
    </section>;
}

const syncLabels = { PENDING: "Đang đồng bộ", SYNCED: "Đã đồng bộ", FAILED: "Đồng bộ thất bại", CANCELLED: "Đã xóa khỏi lịch" };
export default function Meetings({ interviewer = false }: { interviewer?: boolean }) {
    const [params, setParams] = useSearchParams();
    const [minStart] = useState(() => localTime(new Date().toISOString()));
    const [refresh, setRefresh] = useState(0);
    const { rows, loading, error } = useRows<Meeting>("interviews", refresh, pendingDelay);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState("");
    const [fail, setFail] = useState("");
    const [changing, setChanging] = useState(false);
    const schedule = params.get("schedule");
    const selected = rows.find(m => m.id === params.get("detail"));
    const apps = useRows<Submission>(!interviewer && schedule ? "applications" : "", refresh);
    const available = apps.rows.filter(a => ["SHORTLISTED","INTERVIEW_SCHEDULED","INTERVIEWED"].includes(a.status));
    const [application, setApplication] = useState<string>();
    const applicationId = selected?.application_id ?? application ?? available.find(a => a.id === schedule)?.id ?? "";
    const meetings = rows.filter(m => m.application_id === applicationId).reverse();
    const existing = meetings.filter(m => m.status !== "CANCELLED" && m !== selected);
    const [rounds, setRounds] = useState([0]);
    const planning = !interviewer && ((!selected && schedule && !loading && !apps.loading) || changing);
    const process = useRows<ProcessStep>(planning && !selected && applicationId ? "applications/" + applicationId + "/rounds" : "");
    const remaining = remainingRounds(process.rows, existing);
    const [choices, setChoices] = useState<Record<number,string>>({});
    const chosen = rounds.map(key => choices[key] ?? remaining?.[0]);
    const next = remaining?.find(name => !chosen.includes(name));
    const ready = !!applicationId && !process.loading && !process.error && !error && remaining?.length !== 0;
    const panelists = useRows<string>(planning && !apps.error && (selected || available.length)
        ? "interviews/interviewers" : "");
    const canAssign = !panelists.loading && !panelists.error && panelists.rows.length > 0;
    const myEmail = localStorage.getItem("accountEmail")?.trim().toLowerCase();
    const [choice, setChoice] = useState<string>();
    const assigned = choice ?? selected?.interviewer_email?.trim().toLowerCase();
    const currentEmail = panelists.rows.find(email => email === assigned) ?? "";
    const editable = selected && ["SCHEDULED","RESCHEDULED"].includes(selected.status);
    useEffect(() => {
        if (!note || schedule || selected) return;
        const timer = window.setTimeout(() => setRefresh(n => n + 1), 3500);
        return () => window.clearTimeout(timer);
    }, [note, schedule, selected]);
    function close() {
        setParams({});
        setChanging(false);
        setRounds([0]);
        setChoices({});
        setApplication(undefined);
        setChoice(undefined);
        setFail("");
        panelists.reload();
    }
    async function save(action: "save" | "cancel" | "grade", event?: FormEvent<HTMLFormElement>) {
        event?.preventDefault();
        if (busy || (action === "cancel" && !window.confirm("Hủy buổi phỏng vấn và thông báo cho người tham gia?"))) return;
        const fields = event && new FormData(event.currentTarget);
        const values = fields ? Object.fromEntries(fields) : {};
        setBusy(true);
        setFail("");
        setNote("");
        try {
            const root = "/api/v1/interviews";
            const detail = root + "/" + selected?.id;
            if (action === "cancel") await api.delete(detail);
            else if (action === "grade") await api.post(detail + "/evaluation", { score: Number(values.score), comments: values.comments });
            else {
                if (!ready || !canAssign || !fields?.getAll("interviewerEmail").every(email => panelists.rows.includes(String(email)))) {
                    setFail("Hãy chọn người phỏng vấn trong danh sách.");
                    return;
                }
                const plans = rounds.map((_, index) => {
                    const read = (key: string) => String(fields?.getAll(key)[index] ?? "").trim();
                    return { applicationId, round: read("round"), interviewerEmail: read("interviewerEmail"),
                        start: new Date(read("start")).toISOString(), end: new Date(read("end")).toISOString(),
                        location: read("location") };
                });
                const problem = validatePlans(plans, existing);
                if (problem) { setFail(problem); return; }
                if (selected) await api.put(detail, plans[0]);
                else if (plans.length === 1) await api.post(root, plans[0]);
                else await api.post(root + "/rounds", { rounds: plans });
            }
            if (action !== "grade" || interviewer) close();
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
    return <div className={interviewer ? w.standalone : undefined}><section className={s.page + " " + a.page}>
        <header className={a.heading}>
            <h1>{interviewer ? "Lịch được phân công" : "Lịch phỏng vấn"}</h1>
            <div className={a.connection}><Connect provider="calendar" showCalendarLink /></div>
            {interviewer ? <Button variant="outline" onClick={async () => { await logout(); window.location.assign("/login"); }}>Đăng xuất</Button>
                : <Button onClick={() => setParams({ schedule: "new" })}><Plus size={18} />Xếp lịch phỏng vấn</Button>}
        </header>
        {note && <p role="status" className={a.feedback}>{note}</p>}
        <MeetingAgenda rows={rows} error={error} loading={loading} reload={() => setRefresh(n => n + 1)}
            onOpen={detail => setParams({ detail })} />
        {(planning || selected) && <Surface title={planning ? (selected ? "Đổi lịch hoặc phân công" : "Xếp lịch phỏng vấn") : selected!.round} onClose={close}>
            {planning ? apps.error ? <p role="alert">{apps.error}</p> : !selected && !available.length ?
                <p>Hãy duyệt CV trong danh sách đơn ứng tuyển trước khi xếp lịch.</p> :
                <form className={w.form} onSubmit={e => save("save",e)}>
                    {selected ? <strong>{selected.candidate_name} · {selected.title}</strong> :
                        <label>Hồ sơ đã duyệt<select name="applicationId" required value={applicationId} onChange={e => {
                            setApplication(e.target.value);
                            setRounds([0]);
                            setChoices({});
                            setChoice(undefined);
                            setFail("");
                        }}>
                            <option value="">Chọn hồ sơ</option>
                            {available.map(a => <option key={a.id} value={a.id}>{a.name} · {a.title}</option>)}
                        </select></label>}
                    {!!existing.length && <div className={w.note}>
                        <strong>Các vòng đã có</strong>
                        {existing.map(m => <p key={m.id}>{m.round} · {dateTime(m.starts_at)} · {meetingLabels[m.status]}</p>)}
                    </div>}
                    {error && <p role="alert">{error}</p>}
                    {process.loading && <p role="status">Đang tải quy trình phỏng vấn…</p>}
                    {process.error && <p role="alert">Chưa tải được quy trình. <button type="button" onClick={process.reload}>Thử lại</button></p>}
                    {remaining?.length === 0 && <p role="status">Không còn vòng nào cần xếp lịch cho hồ sơ này.</p>}
                    {ready && !selected && !remaining && <p className={w.note}>Tin này chưa có quy trình. Bạn có thể nhập tên vòng phỏng vấn.</p>}
                    {ready && rounds.map((key, index) => <fieldset key={applicationId + key} className={w.round} disabled={busy}>
                        <legend>{selected ? "Thông tin buổi hẹn" : "Buổi phỏng vấn " + (index + 1)}</legend>
                        {remaining ? <label>Vòng phỏng vấn
                            <select required name="round" value={chosen[index]} onChange={e => {
                                setChoices({ ...choices, [key]: e.target.value });
                                setFail("");
                            }}>
                                {remaining.map(name => <option key={name} value={name}
                                    disabled={chosen[index] !== name && chosen.includes(name)}>{name}</option>)}
                            </select>
                        </label> : <label>Tên vòng phỏng vấn<input readOnly={!!selected} name="round" defaultValue={selected?.round ||
                            (existing.length + index === 0 ? "Phỏng vấn kỹ thuật" : "Vòng " + (existing.length + index + 1))} maxLength={150} required /></label>}
                        <div className={w.panelists}>
                            <label>Người phỏng vấn
                                <select name="interviewerEmail" required value={index ? undefined : currentEmail} defaultValue={index ? currentEmail : undefined}
                                    disabled={!canAssign || busy} onChange={e => { if (!index) setChoice(e.target.value); setFail(""); }}>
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
                        <div className={a.times}>
                            <label>Bắt đầu<input type="datetime-local" name="start" required min={minStart} defaultValue={selected && localTime(selected.starts_at)} /></label>
                            <label>Kết thúc<input type="datetime-local" name="end" required defaultValue={selected && localTime(selected.ends_at)} /></label>
                        </div>
                        <label>Địa điểm hoặc liên kết họp<input name="location" defaultValue={selected?.location} required maxLength={500} /></label>
                        {index > 0 && <button className={w.removeRound} type="button"
                            onClick={() => setRounds(rounds.filter(id => id !== key))}>Bỏ vòng này</button>}
                    </fieldset>)}
                    {ready && !selected && rounds.length < 10 && (!remaining || next) && <Button type="button" variant="outline" disabled={busy || !currentEmail || !applicationId}
                        onClick={() => {
                            const key = rounds[rounds.length - 1] + 1;
                            if (next) setChoices({ ...choices, [0]: chosen[0]!, [key]: next });
                            setRounds([...rounds, key]);
                        }}>
                        <Plus size={16} />Thêm vòng phỏng vấn
                    </Button>}
                    {ready && <Button type="submit" loading={busy} disabled={!currentEmail}>
                        {rounds.length === 1 ? "Lưu lịch" : "Lưu " + rounds.length + " vòng"}
                    </Button>}
                </form>
            : selected && <>
                <div className={a.identity}>
                    <div><h3>{selected.candidate_name || "Ứng viên"}</h3><p>{selected.title}</p></div>
                    <span className={a.status} data-status={selected.status}>{meetingLabels[selected.status]}</span>
                </div>
                <div className={a.details}>
                    <p><CalendarDays size={16} />{dateTime(selected.starts_at)} – {dateTime(selected.ends_at)}</p>
                    <MeetingLocation location={selected.location} cancelled={selected.status === "CANCELLED"} />
                    <p><UserRound size={16} />Người phỏng vấn · {selected.interviewer_email}</p>
                    {selected.calendar_status && <p>Google Calendar · {syncLabels[selected.calendar_status]} {selected.calendar_error}</p>}
                </div>
                {selected.sync_error && (interviewer || selected.status !== "COMPLETED") && <p role="alert">Chưa đồng bộ được với hồ sơ ứng tuyển.</p>}
                {selected.status !== "CANCELLED" && <Documents key={selected.id} path={"interviews/" + selected.id} name={selected.candidate_name} />}
                {selected.score != null && <section><h3>Kết quả · {selected.score}/10</h3>
                    <p>{selected.comments}</p><small>{selected.submitted_at && dateTime(selected.submitted_at)}</small></section>}
                {!interviewer && selected.status === "COMPLETED" && <InterviewOutcome key={"outcome-" + selected.id}
                    meeting={selected} rounds={meetings} refresh={() => setRefresh(n => n + 1)} />}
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
