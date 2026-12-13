import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarDays, CalendarPlus, MapPin, UsersRound, Video } from "lucide-react";
import { Avatar, Button } from "../../../../components/common";
import { useRecruitment } from "../../recruitment/recruitment-data/useRecruitment";
import { canChangeInterview, dayKey, displayDate, searchable, upcomingInterviews } from "../../recruitment/recruitment-data/recruitmentUtils";
import { Empty, SearchField, Status } from "../../recruitment/recruitment-ui/RecruitmentUI";
import InterviewPanel from "../interview-panel/InterviewPanel";
import PipelineSource from "../../recruitment/recruitment-ui/PipelineSource";
import InterviewForm from "../interview-form/InterviewForm";
import c from "../../recruitment/recruitment-ui/Console.module.css";
import s from "../../recruitment/recruitment-ui/RecruitmentUI.module.css";

export default function CompanyInterviews() {
    const { data, pipeline, directoryState } = useRecruitment();
    const [params, setParams] = useSearchParams();
    const [message, setMessage] = useState("");
    const [query, setQuery] = useState("");
    const [period, setPeriod] = useState("");
    function changePeriod(value: string) {
        setPeriod(value);
        setWeekStart("");
    }
    const [round, setRound] = useState("");
    const [calendarView, setCalendarView] = useState(false);
    const [weekStart, setWeekStart] = useState("");
    const [format, setFormat] = useState("");
    const [status, setStatus] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const today = dayKey();
    const applicants = new Map([...(pipeline.enabled ? pipeline.submissions : []), ...data.applications].map((a) => [a.id, a]));
    const detail = data.interviews.find((m) => m.id === params.get("detail"));
    const editing = data.interviews.find((m) => m.id === params.get("edit") && canChangeInterview(m));
    const schedule = params.get("schedule");
    const create =
        (schedule === "new" && [...applicants.values()].some(a => a.stage !== "Đã từ chối")) ||
        (schedule && applicants.has(schedule) && applicants.get(schedule)?.stage !== "Đã từ chối");
    const canCreate = [...applicants.values()].some((a) => a.stage !== "Đã từ chối");
    const active = data.interviews.filter((m) => m.status !== "Đã hủy");
    const confirmed = active.filter((m) => m.status === "Đã xác nhận").length;
    const futureMeetings = upcomingInterviews(data);
    const futureIds = new Set(futureMeetings.map(m => m.id));
    const upcoming = futureMeetings.filter(m => m.date <= dayKey(6));
    const periods: Record<string, [string, string]> = {
        today: [today, today],
        tomorrow: [dayKey(1), dayKey(1)],
        week: [today, dayKey(6)],
        custom: [from, to],
    };
    const range = periods[period];
    const rows = data.interviews
        .filter((m) => {
            const a = applicants.get(m.applicationId);
            return (
                a &&
                searchable([a.name, m.jobAtScheduling ?? a.job, m.round, ...m.panel].join(" ")).includes(searchable(query)) &&
                (!round || m.round === round) &&
                (period !== "month" || m.date.slice(0, 7) === today.slice(0, 7)) &&
                (period !== "past" || (m.status !== "Đã hủy" && !futureIds.has(m.id))) &&
                (!format || m.format === format) &&
                (!status || m.status === status) &&
                (!range || ((!range[0] || m.date >= range[0]) && (!range[1] || m.date <= range[1])))
            );
        })
        .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
    const dates = [...new Set(rows.map((r) => r.date))];
    function shiftDate(date: string, offset: number) {
        const result = new Date(date + "T00:00:00Z");
        result.setUTCDate(result.getUTCDate() + offset);
        return result.toISOString().slice(0, 10);
    }
    const firstDate = weekStart || dates[0] || today;
    const weekday = new Date(firstDate + "T00:00:00Z").getUTCDay();
    const monday = shiftDate(firstDate, -(weekday + 6) % 7);
    const weekDates = Array.from({length: 7}, (_, i) => shiftDate(monday, i));
    function reset() {
        setWeekStart("");
        setQuery("");
        setRound("");
        setFormat("");
        setStatus("");
        setPeriod("");
        setFrom("");
        setTo("");
    }
    function open(next: Record<string, string>) {
        setMessage("");
        setParams(next);
    }
    function close() {
        setParams({}, { replace: true });
    }
    function finish(text: string) {
        close();
        setMessage(text);
    }

    return (
        <>
            <div className={s.heading}>
                <div>
                    <h1>Lịch phỏng vấn</h1>
                    <p>Lịch hẹn lưu trong phiên trình duyệt · Giờ Việt Nam (GMT+7).</p>
                </div>
                <div className={s.actions}>
                    <PipelineSource />
                    <Button disabled={!canCreate} onClick={() => open({ schedule: "new" })}>
                        <CalendarPlus size={18} />
                        Lên lịch phỏng vấn
                    </Button>
                </div>
            </div>
            {message && (
                <p className={s.success} role="status">
                    {message}
                </p>
            )}
            {(directoryState === "ready" || data.interviews.length > 0) && (
                <section className={c.metrics} aria-label="Số liệu phỏng vấn">
                    <div><strong>{active.filter(m => m.date === today).length}</strong><span>Lịch hôm nay</span></div>
                    <div><strong>{upcoming.length}</strong><span>Lịch trong 7 ngày tới</span></div>
                    <div><strong>{active.length ? Math.round(confirmed * 100 / active.length) + "%" : "—"}</strong><span>Tỷ lệ xác nhận</span></div>
                </section>
            )}
            {data.interviews.length > 0 && <section className={c.filters}>
                <div className={s.segmented}>
                    {[["", "Tất cả"], ["today", "Hôm nay"], ["week", "7 ngày tới"], ["month", "Tháng này"], ["past", "Đã qua"]].map(([id, label]) =>
                        <button key={id} aria-pressed={period === id} onClick={() => changePeriod(id)}>{label}</button>)}
                </div>
                <div className={c.tools}>
                    <SearchField
                        label="Tìm ứng viên, vị trí, người phỏng vấn"
                        value={query}
                        onChange={setQuery}
                    />
                    <select aria-label="Thời gian" value={period} onChange={(e) => changePeriod(e.target.value)}>
                        <option value="">Mọi thời điểm</option>
                        <option value="today">Hôm nay</option>
                        <option value="tomorrow">Ngày mai</option>
                        <option value="week">7 ngày tới</option>
                        <option value="month">Tháng này</option><option value="past">Đã qua</option>
                        <option value="custom">Tùy chỉnh</option>
                    </select>
                    <select aria-label="Hình thức" value={format} onChange={(e) => setFormat(e.target.value)}>
                        <option value="">Mọi hình thức</option>
                        <option>Trực tuyến</option>
                        <option>Tại văn phòng</option>
                    </select>
                    <select
                        aria-label="Trạng thái"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">Mọi trạng thái</option>
                        <option>Đã xác nhận</option>
                        <option>Chờ xác nhận</option>
                        <option>Đã hủy</option>
                    </select>
                    <select aria-label="Vòng phỏng vấn" value={round} onChange={e => setRound(e.target.value)}>
                        <option value="">Tất cả vòng</option>{[...new Set(data.interviews.map(m => m.round))].map(r => <option key={r}>{r}</option>)}
                    </select>
                    <button className={s.textButton} aria-pressed={calendarView} onClick={() => { setCalendarView(!calendarView); setWeekStart(""); }}>{calendarView ? "Xem danh sách" : "Xem lịch tuần"}</button>
                    <button className={s.textButton} onClick={reset}>
                        Xóa bộ lọc
                    </button>
                    {period === "custom" && (
                        <div className={s.dateRange}>
                            <label>
                                Từ ngày{" "}
                                <input
                                    aria-label="Từ ngày"
                                    type="date"
                                    value={from}
                                    max={to}
                                    onChange={(e) => setFrom(e.target.value)}
                                />
                            </label>
                            <label>
                                Đến ngày{" "}
                                <input
                                    aria-label="Đến ngày"
                                    type="date"
                                    value={to}
                                    min={from}
                                    onChange={(e) => setTo(e.target.value)}
                                />
                            </label>
                        </div>
                    )}
                </div>
            </section>}
            <div className={c.split}><div className={c.stream}>
            {calendarView && rows.length > 0 && <section className={c.record} aria-label="Lịch tuần">
                <header className={c.foot}><button className={s.textButton} onClick={() => setWeekStart(shiftDate(monday, -7))}>← Tuần trước</button>
                    <strong>{displayDate(monday)} – {displayDate(weekDates[6])}</strong>
                    <button className={s.textButton} onClick={() => setWeekStart(shiftDate(monday, 7))}>Tuần sau →</button></header>
                {weekDates.map(date => <div className={c.calendarDay} key={date}><strong>{displayDate(date)}</strong>
                    <div>{rows.filter(m => m.date === date).map(m =>
                        <button key={m.id} className={c.slot} onClick={() => open({ detail: m.id })}>
                            {m.start} – {m.end} · {applicants.get(m.applicationId)?.name} · {m.round}
                        </button>)}{!dates.includes(date) && <small>Trống</small>}</div></div>)}
            </section>}
            {!calendarView && dates.map((date) => (
                <section key={date} className={s.agenda}>
                    <header>
                        <CalendarDays size={19} />
                        <h2>
                            {date === today ? "Hôm nay · " : date === dayKey(1) ? "Ngày mai · " : ""}
                            {displayDate(date)}
                        </h2>
                        <small>{rows.filter((m) => m.date === date).length} cuộc phỏng vấn</small>
                    </header>
                    {rows
                        .filter((m) => m.date === date)
                        .map((m) => {
                            const a = applicants.get(m.applicationId)!;
                            return (
                                <article className={c.interactiveRecord} key={m.id}>
                                    <div className={c.body}><div className={c.row}>
                                        <strong className={c.pill}>{m.start} – {m.end}</strong>
                                        <Status value={m.status} />
                                    </div>
                                    <div className={c.strip}><Avatar size="sm" name={a.name} /><strong>{a.name}</strong><span>{m.jobAtScheduling ?? a.job} · {m.round}</span></div>
                                    <div className={c.strip}>
                                        {m.format === "Trực tuyến" ? <Video size={15} /> : <MapPin size={15} />}
                                        <span>{m.format}{m.format === "Tại văn phòng" && m.location && " · " + m.location}</span>
                                    </div></div>
                                    <footer className={c.foot}>
                                        <small><UsersRound size={14} /> {m.panel.join(", ")}</small>
                                        <button className={`${s.textButton} ${c.cardAction}`} onClick={() => open({ detail: m.id })}>Xem chi tiết →</button>
                                    </footer>
                                </article>
                            );
                        })}
                </section>
            ))}
            {!data.interviews.length && directoryState === "loading" && <p role="status">Đang tải lịch trong phiên…</p>}
            {!data.interviews.length && directoryState === "ready" ? (
                <section className={s.state}>
                    <CalendarDays size={32} />
                    <h2>Chưa có lịch phỏng vấn</h2>
                    <p>{canCreate ? "Chọn ứng viên và khung giờ để tạo lịch hẹn đầu tiên." : "Cần có hồ sơ ứng viên để lên lịch phỏng vấn."}</p>
                    {canCreate && <button className={s.textButton} onClick={() => open({ schedule: "new" })}>Tạo lịch hẹn đầu tiên →</button>}
                </section>
            ) : data.interviews.length > 0 && !rows.length && <Empty title="Không có lịch phù hợp" filtered onReset={reset} />}
            </div><aside className={c.inspector}>
                <h2><UsersRound size={17} /> Hội đồng phỏng vấn</h2>
                <small>{data.interviewers.length} người trong danh sách mẫu · Lịch 7 ngày tới</small>
                <dl className={c.info}>{data.interviewers.map(person =>
                    <div key={person}><dt>{person}</dt><dd>{upcoming.filter(m => m.panel.includes(person)).length} lịch</dd></div>)}</dl>
            </aside></div>
            {detail && applicants.has(detail.applicationId) && (
                <InterviewPanel
                    key={detail.id}
                    item={detail}
                    applicant={applicants.get(detail.applicationId)!}
                    onClose={close}
                    onEdit={() => open({ edit: detail.id })}
                    onCancelled={() => finish("Đã hủy lịch mẫu trong phiên này.")}
                />
            )}
            {!detail && (editing || create) && (
                <InterviewForm
                    key={editing?.id ?? schedule}
                    initial={editing}
                    applicationId={schedule === "new" ? undefined : schedule ?? undefined}
                    onClose={close}
                    onSaved={() => finish("Đã lưu lịch mẫu trong phiên này.")}
                />
            )}
        </>
    );
}
