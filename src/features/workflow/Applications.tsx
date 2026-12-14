import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock3, RefreshCw, Search, X } from "lucide-react";
import { Button } from "../../components/common";
import api, { apiErrorMessage } from "../../services/api";
import { ROUTES } from "../../routers/routePaths";
import { Empty } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import { searchable } from "../company/recruitment/recruitment-data/recruitmentUtils";
import { Documents } from "./Documents";
import { stages, useRows, type Stage, type Submission } from "./workflow";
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

function Decision({ application, onUpdated }: { application: Submission; onUpdated: () => void }) {
    const [pending, setPending] = useState<Stage>();
    const [message, setMessage] = useState("");
    const { id, status } = application;

    async function move(next: Stage) {
        if (pending) return;
        setPending(next);
        setMessage("");
        try {
            await api.patch("/api/v1/applications/" + id, { status: next });
            onUpdated();
        } catch (e) {
            setMessage(apiErrorMessage(e, "Chưa cập nhật được trạng thái. Hãy thử lại."));
        } finally {
            setPending(undefined);
        }
    }

    if (["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(status)) return null;
    return <footer className={s.actionArea}>
        {message && <p role="alert">{message}</p>}
        {status === "SUBMITTED" && <Button loading={!!pending} onClick={() => move("REVIEWING")}>Bắt đầu xem xét</Button>}
        {status === "REVIEWING" && <Button loading={!!pending} onClick={() => move("SHORTLISTED")}><Check size={18} /> Duyệt CV</Button>}
        {status === "INTERVIEWED" && <>
            <Button loading={pending === "ACCEPTED"} disabled={!!pending} onClick={() => move("ACCEPTED")}>Chấp nhận</Button>
            <Button loading={pending === "REJECTED"} disabled={!!pending} variant="outline" onClick={() => move("REJECTED")}>Từ chối</Button>
        </>}
        {["SHORTLISTED", "INTERVIEW_SCHEDULED", "INTERVIEWED"].includes(status) &&
            <Link className={status === "INTERVIEWED" ? s.secondary : "btn btn-primary"}
                to={ROUTES.RECRUITER.INTERVIEWS + "?schedule=" + id}>
                {status === "SHORTLISTED" ? <><CalendarPlus size={18} /> Xếp lịch phỏng vấn</>
                    : <><CalendarDays size={18} /> Xem phỏng vấn</>}
            </Link>}
    </footer>;
}

export default function Applications() {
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
    const selected = items[index];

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
                    <button type="button" className={s.icon} disabled={loading} aria-label="Tải lại danh sách" title="Tải lại" onClick={reload}>
                        <RefreshCw size={17} />
                    </button>
                </div>
                <div className={s.filters}>
                    <label className={s.search}>
                        <Search size={17} aria-hidden="true" />
                        <input ref={search} type="search" aria-label="Tìm ứng viên, vị trí" placeholder="Tìm ứng viên, vị trí"
                            value={query} onChange={e => { setQuery(e.target.value); if (id) select(); }} />
                    </label>
                    <select aria-label="Trạng thái ứng tuyển" value={filter} onChange={e => { setFilter(e.target.value); if (id) select(); }}>
                        <option value="">Tất cả trạng thái</option>
                        {Object.entries(stages).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                </div>
            </div>
            {loading ? <p role="status" className={s.note}>Đang tải hồ sơ…</p>
                : error ? <p role="alert" className={s.note}>{error}</p>
                : items.length ? <ul className={s.rows} aria-label="Hồ sơ ứng tuyển">
                    {items.map(a => <li key={a.id}>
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
                <Decision application={selected} onUpdated={() => {
                    if (filter) select();
                    reload();
                }} />
            </Fragment>
        </section>}
    </section>;
}
