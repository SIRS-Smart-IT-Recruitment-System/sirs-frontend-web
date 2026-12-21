import { remainingRounds, type ProcessStep } from "./rounds";
import { Compare, PrivateNote, Rounds } from "./ReviewTools";
import SkillMatch from "./SkillMatch";
import w from "./Workflow.module.css";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Clock3, RefreshCw, Search, X } from "lucide-react";
import { Button } from "../../components/common";
import api, { apiErrorMessage } from "../../services/api";
import { ROUTES } from "../../routers/routePaths";
import { Empty } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import { searchable } from "../company/recruitment/recruitment-data/recruitmentUtils";
import { Documents } from "./Documents";
import { stages, useRows, type Stage, type Meeting, type Submission } from "./workflow";
import s from "./Applications.module.css";

const displayDate = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
const displayTime = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });

function Timestamp({ value }: { value: string }) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return <>—</>;
    return <time dateTime={value}>{displayTime.format(date)} · {displayDate.format(date)}</time>;
}

function Initials({ name }: { name: string }) {
    const parts = name?.trim().split(/\s+/).slice(-2) ?? [];
    return <span aria-hidden="true" className={s.avatar}>{parts.map(word => word[0]).join("").toUpperCase() || "?"}</span>;
}

function StageLabel({ status }: { status: Stage }) {
    return <span className={s.stage} data-stage={status}>{stages[status]}</span>;
}

function Decision({ application, meetings, onUpdated }: { application: Submission; meetings: Meeting[]; onUpdated: () => void }) {
    const [pending, setPending] = useState<Stage>();
    const [message, setMessage] = useState("");
    const [reject, setReject] = useState(false);
    const [reason, setReason] = useState("");
    const { id, status } = application;
    const eligible = ["SHORTLISTED", "INTERVIEW_SCHEDULED", "INTERVIEWED"].includes(status);
    const process = useRows<ProcessStep>(eligible ? "applications/" + id + "/rounds" : "");
    const remaining = remainingRounds(process.rows, meetings);
    const canDecide = status === "INTERVIEWED" || (status === "SHORTLISTED" && process.rows.length > 0 && !process.rows.some(step => step.kind === "INTERVIEW"));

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
        <strong>Phản hồi đã gửi ứng viên</strong><p>{application.rejection_reason}</p>
    </section>;
    if (["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(status)) return null;
    if (reject) return <footer className={s.actionArea}>
        <div className={w.form}>
            <label>Lý do từ chối
                <textarea autoFocus required maxLength={1500} disabled={!!pending} value={reason}
                    onChange={e => setReason(e.target.value)} placeholder="Nêu yêu cầu còn thiếu và gợi ý cải thiện…" />
            </label>
            <p className={w.note}>Ứng viên sẽ thấy nội dung này trong hồ sơ và nhận qua email.</p>
        </div>
        {message && <p role="alert">{message}</p>}
        <Button variant="outline" disabled={!!pending} onClick={() => { setReject(false); setMessage(""); }}>Quay lại</Button>
        <Button loading={!!pending} disabled={!reason.trim()} onClick={() => move("REJECTED")}>Từ chối và gửi phản hồi</Button>
    </footer>;
    return <footer className={s.actionArea}>
        {message && <p role="alert">{message}</p>}
        {status === "SUBMITTED" && <Button loading={!!pending} onClick={() => move("REVIEWING")}>Bắt đầu xem xét</Button>}
        {status === "REVIEWING" && <Button loading={!!pending} onClick={() => move("SHORTLISTED")}><Check size={18} /> Duyệt CV</Button>}
        {process.error && <p role="alert">Chưa tải được quy trình. <button type="button" onClick={process.reload}>Thử lại</button></p>}
        {remaining && remaining.length > 0 && <div className={w.note}>
            Chưa xếp lịch · {remaining.join(", ")}
        </div>}
        {canDecide && <Button loading={!!pending} onClick={() => move("ACCEPTED")}>Chấp nhận</Button>}
        {(status === "REVIEWING" || canDecide) &&
            <Button disabled={!!pending} variant="outline" onClick={() => setReject(true)}>Từ chối</Button>}
        {!pending && eligible && !process.loading && !process.error && remaining?.length !== 0 &&
            <Link className={status === "INTERVIEWED" ? s.secondary : "btn btn-primary"}
                to={ROUTES.RECRUITER.INTERVIEWS + "?schedule=" + id}>
                <CalendarPlus size={18} />{status === "SHORTLISTED" ? "Xếp lịch phỏng vấn" : "Thêm vòng phỏng vấn"}
            </Link>}
    </footer>;
}

export default function Applications({ onChange }: { onChange?: () => void }) {
    const { rows, error, loading, reload } = useRows<Submission>("applications");
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("");
    const detail = useRef<HTMLElement>(null);
    const lastRow = useRef<HTMLButtonElement>(null);
    const search = useRef<HTMLInputElement>(null);
    const id = params.get("submission");
    const needle = searchable(query);
    const items = rows.filter(a => (!filter || filter === a.status)
        && searchable([a.name, a.title, a.company].join(" ")).includes(needle));
    const index = items.findIndex(a => a.id === id);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [chosen, setChosen] = useState<string[]>([]);
    const [comparing, setComparing] = useState(false);
    const comparison = items.filter(a => chosen.includes(a.id) && a.status !== "WITHDRAWN");
    const selected = items[index];
    const meetings = useRows<Meeting>(selected || comparing ? "interviews" : "");
    const rounds = meetings.rows.filter(m => m.application_id === id).reverse();
    const meetingMessage = meetings.loading ? "Đang tải lịch…" : meetings.error;

    function select(next?: string) {
        const updated = new URLSearchParams(params);
        if (next) updated.set("submission", next);
        else updated.delete("submission");
        setParams(updated, { replace: !!id, preventScrollReset: true });
    }

    useLayoutEffect(() => {
        if (!id || !detail.current) return;
        if (!detail.current.contains(document.activeElement)) detail.current.focus({ preventScroll: true });
        detail.current.scrollIntoView({ block: "nearest", behavior: "instant" });
        lastRow.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }, [id, loading]);

    function close() {
        const previous = lastRow.current;
        select();
        requestAnimationFrame(() => (previous?.isConnected ? previous : search.current)?.focus());
    }

    return <section className={s.workspace} data-open={!!selected}>
        <div className={s.directory}>
            <div className={s.controls}>
                <div className={s.listTitle}>
                    <h2>Đơn ứng tuyển</h2>
                    {!loading && !error && <span aria-live="polite">{items.length === rows.length ? items.length : items.length + " / " + rows.length}</span>}
                    <button type="button" className={s.icon} disabled={loading} aria-label="Tải lại danh sách" title="Tải lại" onClick={() => { setNotes({}); setChosen([]); reload(); onChange?.(); }}>
                        <RefreshCw size={17} />
                    </button>
                </div>
                <div className={s.filters}>
                    <label className={s.search}>
                        <Search size={17} aria-hidden="true" />
                        <input ref={search} type="search" aria-label="Tìm ứng viên, vị trí" placeholder="Tìm ứng viên, vị trí"
                            value={query} onChange={e => { setQuery(e.target.value); setChosen([]); if (id) select(); }} />
                    </label>
                    <select aria-label="Trạng thái ứng tuyển" value={filter} onChange={e => { setFilter(e.target.value); setChosen([]); if (id) select(); }}>
                        <option value="">Tất cả trạng thái</option>
                        {Object.entries(stages).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                </div>
                {items.length > 1 && <div className={s.tools}>
                    <span className={w.note}>Chọn 2–3 hồ sơ để so sánh</span>
                    {comparison.length > 0 && <button className={s.secondary} onClick={() => setChosen([])}>Bỏ chọn</button>}
                    <Button variant="outline" disabled={comparison.length < 2} onClick={() => setComparing(true)}>
                        So sánh ({comparison.length})
                    </Button>
                </div>}
            </div>
            {comparing && <Compare items={comparison} meetings={meetings.rows} message={meetingMessage}
                close={() => setComparing(false)} open={next => { setComparing(false); select(next); }} />}
            {loading ? <p role="status" className={s.note}>Đang tải hồ sơ…</p>
                : error ? <p role="alert" className={s.note}>{error}</p>
                : items.length ? <ul className={s.rows} aria-label="Hồ sơ ứng tuyển">
                    {items.map(a => <li key={a.id}>
                        {items.length > 1 && <label className={s.pick}>
                            <input type="checkbox" aria-label={"So sánh " + a.name + " · " + a.title}
                                checked={comparison.includes(a)} disabled={a.status === "WITHDRAWN" || (comparison.length >= 3 && !comparison.includes(a))}
                                onChange={e => setChosen(e.target.checked ? [...chosen, a.id] : chosen.filter(key => key !== a.id))} />
                        </label>}
                        <button className={s.row} type="button" ref={a === selected ? lastRow : undefined}
                            aria-current={a === selected ? "true" : undefined} onClick={() => select(a.id)}>
                            <Initials name={a.name} />
                            <span className={s.person}><strong>{a.name || "Ứng viên"}</strong><span>{a.title}</span></span>
                            <span className={s.updated}>Cập nhật <Timestamp value={a.updated_at} /></span>
                            <StageLabel status={a.status} />
                            <ChevronRight size={17} className={s.chevron} aria-hidden="true" />
                        </button>
                    </li>)}
                </ul> : <Empty title={rows.length ? "Không có hồ sơ phù hợp" : "Chưa có đơn ứng tuyển"}
                    filtered={!!rows.length} onReset={() => { setQuery(""); setFilter(""); }} />}
        </div>
        {selected && <section className={s.detail} ref={detail} tabIndex={-1} aria-label="Chi tiết đơn ứng tuyển"
            onKeyDown={e => { if (e.key === "Escape" && !(e.target as HTMLElement).closest("dialog")) close(); }}>
            <div className={s.navigation}>
                <h2>Hồ sơ ứng tuyển</h2>
                <span>{index + 1} / {items.length}</span>
                <button className={s.icon} aria-label="Hồ sơ trước" disabled={!index} onClick={() => select(items[index - 1].id)}><ChevronLeft size={19} /></button>
                <button className={s.icon} aria-label="Hồ sơ tiếp theo" disabled={index + 1 === items.length} onClick={() => select(items[index + 1].id)}><ChevronRight size={19} /></button>
                <button className={s.icon} aria-label="Đóng hồ sơ" onClick={close}><X size={19} /></button>
            </div>
            <div className={s.profile} aria-live="polite">
                <Initials name={selected.name} />
                <div><h3>{selected.name || "Ứng viên"}</h3><p>{selected.title}</p></div>
                <StageLabel status={selected.status} />
            </div>
            <div className={s.dates}>
                <span><Clock3 size={15} /> Nộp lúc <Timestamp value={selected.submitted_at} /></span>
                <span>Cập nhật <Timestamp value={selected.updated_at} /></span>
            </div>
            <Fragment key={selected.id}>
                {selected.status !== "WITHDRAWN" && <Documents name={selected.name} path={"applications/" + selected.id} compact />}
                {selected.status !== "WITHDRAWN" && <>
                    <SkillMatch skills={selected.skills} />
                    {meetingMessage ? <p className={w.note}>{meetingMessage}</p> : <Rounds meetings={rounds} />}
                    <PrivateNote item={{ ...selected, internal_note: notes[selected.id] ?? selected.internal_note }}
                        onSaved={text => setNotes(previous => ({...previous, [selected.id]: text}))} />
                </>}
                <Decision application={selected} meetings={rounds} onUpdated={() => {
                    if (filter) select();
                    onChange?.();
                    reload();
                }} />
            </Fragment>
        </section>}
    </section>;
}
