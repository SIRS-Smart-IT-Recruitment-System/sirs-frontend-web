import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, MapPin, RefreshCw, Video, X } from "lucide-react";
import { Empty, SearchField } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import { dayKey, groupMeetings, meetingLabels, monthDays } from "./agendaDates";
import { interviewClock as clock, interviewDate, interviewZone, vietnamDateKey } from "./interviewTime";
import type { Meeting } from "./workflow";
import styles from "./MeetingAgenda.module.css";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const date = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
const weekday = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: interviewZone });

function useToday() {
    const [today, setToday] = useState(() => vietnamDateKey(Date.now()));
    useEffect(() => {
        const tomorrow = Date.parse(today + "T00:00:00+07:00") + 86400000;
        const timer = window.setTimeout(() => setToday(vietnamDateKey(Date.now())), tomorrow - Date.now());
        return () => window.clearTimeout(timer);
    }, [today]);
    return today;
}

function MonthPicker({ month, today, selected, days, onMonth, onSelect }: {
    month: Date; today: string; selected: string; days: Map<string, Meeting[]>;
    onMonth: (month: Date) => void; onSelect: (day: string) => void;
}) {
    const year = month.getFullYear(), index = month.getMonth();
    return <aside className={styles.month} aria-label="Chọn ngày phỏng vấn">
        <header>
            <h2 aria-live="polite">Tháng {index + 1}, {year}</h2>
            <button type="button" aria-label="Tháng trước" onClick={() => onMonth(new Date(year, index - 1, 1))}>
                <ChevronLeft size={18} />
            </button>
            <button type="button" aria-label="Tháng sau" onClick={() => onMonth(new Date(year, index + 1, 1))}>
                <ChevronRight size={18} />
            </button>
        </header>
        <div className={styles.grid}>
            {weekdays.map(w => <span key={w} aria-hidden="true">{w}</span>)}
            {monthDays(month).map(d => {
                const key = dayKey(d);
                const count = days.get(key)?.length ?? 0;
                return <button key={key} type="button" data-outside={d.getMonth() !== index}
                    aria-pressed={selected === key} aria-current={key === today ? "date" : undefined}
                    aria-label={date.format(d) + ", " + count + " buổi"}
                    onClick={() => onSelect(key === selected ? "" : key)}>
                    {d.getDate()}{count > 0 && <i aria-hidden="true" />}
                </button>;
            })}
        </div>
        <footer>
            <span><i aria-hidden="true" />Có lịch phỏng vấn</span>
            <button type="button" onClick={() => onSelect(today)}>Hôm nay</button>
        </footer>
    </aside>;
}

export function MeetingLocation({ location, cancelled }: { location: string; cancelled: boolean }) {
    const online = /^https:\/\/\S+$/i.test(location) && URL.canParse(location);
    if (online && !cancelled) return <a className={styles.location} href={location} title={location} target="_blank" rel="noreferrer">
        <Video size={16} /> Vào phòng họp <ExternalLink size={13} />
    </a>;
    return <span className={styles.location}><MapPin size={15} />{location}</span>;
}

function MeetingRow({ meeting: m, onOpen }: { meeting: Meeting; onOpen: (id: string) => void }) {
    const start = new Date(m.starts_at), end = new Date(m.ends_at);
    const name = m.candidate_name?.trim() || "Ứng viên";
    const initials = name.split(/\s+/).slice(-2).map(part => part[0]).join("").toUpperCase();
    return <article className={styles.row}>
        <div className={styles.time}>
            <time dateTime={m.starts_at}>{clock.format(start)}</time>
            <time dateTime={m.ends_at}>{clock.format(end)}{vietnamDateKey(start.getTime()) !== vietnamDateKey(end.getTime()) && " " + interviewDate.format(end)}</time>
        </div>
        <span className={styles.avatar} aria-hidden="true">{initials}</span>
        <div className={styles.person}>
            <h3>{name}</h3>
            <p>{m.title}</p>
        </div>
        <span className={styles.status} data-status={m.status}>{meetingLabels[m.status]}</span>
        <div className={styles.meta}>
            <span>{m.round}</span>
            <MeetingLocation location={m.location} cancelled={m.status === "CANCELLED"} />
        </div>
        <button type="button" className={styles.open} aria-label={"Xem chi tiết phỏng vấn " + name + " lúc " + clock.format(start)}
            onClick={() => onOpen(m.id)}>Xem chi tiết <ChevronRight size={16} /></button>
    </article>;
}

interface AgendaProps {
    rows: Meeting[];
    loading: boolean;
    error: string;
    reload: () => void;
    onOpen: (id: string) => void;
}

export default function MeetingAgenda({ rows, loading, error, reload, onOpen }: AgendaProps) {
    const today = useToday();
    const [month, setMonth] = useState(() => new Date(today + "T12:00:00"));
    const [selected, setSelected] = useState("");
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("");
    const days = useMemo(() => groupMeetings(rows, query, status, today), [rows, query, status, today]);
    const visible = [...days].filter(([key]) => !selected || selected === key);
    function choose(day: string) {
        setSelected(day);
        if (day) setMonth(new Date(day + "T12:00:00"));
    }
    function reset() {
        setQuery("");
        setStatus("");
        setSelected("");
        setMonth(new Date(today + "T12:00:00"));
    }
    return <div className={styles.layout}>
        <section className={styles.agenda} aria-label="Danh sách phỏng vấn">
            <div className={styles.tools}>
                <SearchField label="Tìm ứng viên, vị trí, vòng phỏng vấn" value={query} onChange={setQuery} />
                <label className={styles.filter}>
                    <select aria-label="Lọc lịch phỏng vấn" value={status} onChange={e => setStatus(e.target.value)}>
                        <option value="">Tất cả trạng thái</option>
                        {Object.entries(meetingLabels).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                    <ChevronDown size={16} />
                </label>
                <input className={styles.mobileDate} type="date" aria-label="Chọn ngày phỏng vấn"
                    value={selected} onChange={e => choose(e.target.value)} />
                <button type="button" onClick={reload} disabled={loading} aria-label="Tải lại lịch" title="Tải lại lịch">
                    <RefreshCw size={17} />
                </button>
            </div>
            {selected && <div className={styles.selection}>
                <button type="button" onClick={() => choose("")} aria-label="Bỏ lọc theo ngày">
                    {date.format(new Date(selected + "T12:00:00"))}<X size={15} />
                </button>
            </div>}
            {error ? <p className={styles.notice} role="alert">{error} <button onClick={reload}>Thử lại</button></p>
                : loading ? <p className={styles.notice} role="status">Đang tải lịch…</p>
                : !visible.length ? <Empty title={rows.length ? "Không có buổi phỏng vấn phù hợp" : "Chưa có lịch phỏng vấn"}
                    filtered={!!(query || status || selected)} onReset={reset} />
                : visible.map(([key, group]) => {
                    const day = new Date(group[0].starts_at);
                    return <section key={key} className={styles.day}>
                        <header>
                            <CalendarDays size={17} aria-hidden="true" />
                            <h2>{key === today ? "Hôm nay" : weekday.format(day)}, {interviewDate.format(day)}</h2>
                            <span>{group.length} buổi · UTC+7</span>
                        </header>
                        {group.map(m => <MeetingRow key={m.id} meeting={m} onOpen={onOpen} />)}
                    </section>;
                })}
        </section>
        <MonthPicker month={month} today={today} selected={selected} days={days}
            onMonth={value => { setMonth(value); setSelected(""); }} onSelect={choose} />
    </div>;
}
