import { nextRoundIndex, roundTimeline, type ProcessStep } from "../../workflow/rounds";
import { useState, useSyncExternalStore } from "react";
import { generatePath, Link, useSearchParams } from "react-router-dom";
import {
    ArrowDownWideNarrow, ArrowUpNarrowWide, ArrowUpRight, CalendarDays, Check, ChevronDown, ChevronRight, CircleCheck,
    CircleMinus, CircleX, Clock3, FileCheck2, FileSearch, RefreshCw, Search,
    TriangleAlert, Video, type LucideIcon,
} from "lucide-react";
import { Button } from "../../../components/common";
import { ROUTES } from "../../../routers/routePaths";
import api, { apiErrorMessage } from "../../../services/api";
import { Empty, Surface } from "../../company/recruitment/recruitment-ui/RecruitmentUI";
import SkillMatch from "../../workflow/SkillMatch";
import w from "../../workflow/Workflow.module.css";
import { stages, useRows, type Meeting, type Stage, type Submission } from "../../workflow/workflow";
import illustration from "./inbox.svg";
import s from "./CandidateApplications.module.css";

const dateFormat = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });

function dateTime(value: string) {
    const date = new Date(value);
    return `${timeFormat.format(date)} · ${dateFormat.format(date)}`;
}

const statusInfo: Record<Stage, { icon: LucideIcon; tone: string; hint: string }> = {
    SUBMITTED: { icon: Clock3, tone: "waiting", hint: "Đang chờ nhà tuyển dụng xem hồ sơ." },
    REVIEWING: { icon: FileSearch, tone: "review", hint: "Nhà tuyển dụng đang xem xét hồ sơ của bạn." },
    SHORTLISTED: { icon: FileCheck2, tone: "success", hint: "CV đã được duyệt." },
    INTERVIEW_SCHEDULED: { icon: CalendarDays, tone: "review", hint: "Đã có lịch phỏng vấn cho vị trí này." },
    INTERVIEWED: { icon: Video, tone: "waiting", hint: "Đang chờ kết quả tuyển dụng." },
    ACCEPTED: { icon: CircleCheck, tone: "success", hint: "Nhà tuyển dụng đã chấp nhận hồ sơ của bạn." },
    REJECTED: { icon: CircleX, tone: "rejected", hint: "Nhà tuyển dụng đã từ chối hồ sơ của bạn." },
    WITHDRAWN: { icon: CircleMinus, tone: "withdrawn", hint: "Bạn đã rút hồ sơ và không thể nộp lại cho vị trí này." },
};

const compactLayout = () => window.matchMedia("(max-width: 900px)");
function subscribeLayout(update: () => void) {
    const media = compactLayout();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
}

function Status({ status }: { status: Stage }) {
    const { icon: Icon, tone } = statusInfo[status];
    return <span className={s.status} data-tone={tone}><Icon size={15} aria-hidden />{stages[status]}</span>;
}

function CompanyMark({ company }: { company: string }) {
    const words = company?.trim().split(/\s+/) ?? [];
    const initials = words.slice(0, 2).map(word => word[0]).join("").toUpperCase();
    return <span className={s.mark} aria-hidden data-color={initials ? initials.charCodeAt(0) % 4 : undefined}>{initials || "—"}</span>;
}

function Progress({ item }: { item: Submission }) {
    const process = useRows<ProcessStep>("applications/" + item.id + "/rounds");
    const interviews = useRows<Meeting>("interviews");
    const { status } = item;
    const ended = ["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(status);
    const reviewed = !["SUBMITTED", "REVIEWING"].includes(status);
    const approved = item.shortlisted || item.interviewed || (reviewed && !["REJECTED", "WITHDRAWN"].includes(status));
    const timeline = roundTimeline(process.rows, interviews.rows.filter(m => m.application_id === item.id));
    const next = nextRoundIndex(timeline);
    const offer = process.rows.find(step => step.kind === "OFFER");
    const cv = process.rows.find(step => step.kind === "CV");
    const steps: { label: string; hint?: string; time?: string; current?: boolean; done?: boolean }[] = [
        { label: "Đã nộp hồ sơ", time: item.submitted_at, done: true },
        { label: cv?.name ?? "Xét duyệt CV", current: !reviewed, done: approved,
            hint: approved ? statusInfo.SHORTLISTED.hint : !reviewed ? statusInfo[status].hint : undefined },
    ];
    for (const [index, { name, meeting }] of timeline.entries()) {
        const done = meeting?.status === "COMPLETED";
        const cancelled = meeting?.status === "CANCELLED";
        const hint = done ? "Đã hoàn thành" : cancelled ? "Đã hủy lịch" : meeting ?
            (meeting.status === "RESCHEDULED" ? "Đã đổi lịch" : "Đã xếp lịch") :
            ended ? "Không diễn ra" : interviews.error ? "Chưa rõ lịch" : "Chưa xếp lịch";
        steps.push({ label: name, hint, done, time: cancelled ? undefined : meeting?.starts_at,
            current: !ended && approved && index === next });
    }
    const manual = !process.rows.length && !timeline.length && !process.error && !interviews.error;
    if (manual && !ended && status !== "INTERVIEWED") {
        steps.push({ label: "Phỏng vấn", hint: status === "INTERVIEW_SCHEDULED" ? statusInfo[status].hint : "Chưa xếp lịch", current: approved });
    }
    const awaitingResult = approved && next < 0 && (!manual || status === "INTERVIEWED") && !process.error && !interviews.error;
    steps.push({
        label: status === "WITHDRAWN" ? "Đã rút hồ sơ" : offer && status !== "REJECTED" ? "Kết quả · " + offer.name : "Kết quả",
        current: ended || awaitingResult, done: status === "ACCEPTED",
        hint: ended ? statusInfo[status].hint : awaitingResult ? statusInfo.INTERVIEWED.hint : undefined,
    });
    if (process.loading || interviews.loading) return <p role="status">Đang tải tiến trình…</p>;
    return <>
        {(process.error || interviews.error) && <p role="alert" className={w.note}>
            Chưa tải đủ thông tin các vòng. <button type="button" onClick={() => {
                if (process.error) process.reload();
                if (interviews.error) interviews.reload();
            }}>Thử lại</button>
        </p>}
        <ol className={s.progress} aria-label="Tiến trình ứng tuyển">
            {steps.map(({ label, current, done, hint, time }, index) => (
                <li key={index} aria-current={current ? "step" : undefined} data-done={!!done}>
                    <span className={s.point} aria-hidden>
                        {done ? <Check size={14} strokeWidth={3} /> : current && ended ? <CircleMinus size={20} /> : null}
                    </span>
                    <div>
                        <strong>{label}</strong>
                        {hint && <p>{hint}</p>}
                        {time && <time dateTime={time}>{dateTime(time)}</time>}
                    </div>
                </li>
            ))}
        </ol>
    </>;
}

function Details({ item, onWithdraw }: { item: Submission; onWithdraw: () => void }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    async function withdraw() {
        if (busy || !window.confirm(`Rút hồ sơ ứng tuyển vị trí ${item.title}? Bạn sẽ không thể nộp lại cho tin này.`)) return;
        setBusy(true);
        setError("");
        try {
            await api.patch("/api/v1/applications/" + item.id, { status: "WITHDRAWN" });
            onWithdraw();
        } catch (e) {
            setError(apiErrorMessage(e, "Chưa rút được hồ sơ. Vui lòng thử lại."));
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className={s.details}>
            <header className={s.identity}>
                <CompanyMark company={item.company} />
                <div>
                    <h2>{item.title}</h2>
                    <p>{item.company}</p>
                </div>
            </header>
            <div className={s.meta}>
                <Status status={item.status} />
                <span>Cập nhật <time dateTime={item.updated_at}>{dateTime(item.updated_at)}</time></span>
            </div>
            {item.git_score != null && <p className={s.meta}>
                <strong>{item.git_recovered ? "Điểm Git khôi phục" : "Điểm Git đã gửi"} · {item.git_score.toLocaleString("vi-VN")}/100</strong>
                {item.git_analyzed_at && <span>Chấm ngày {dateFormat.format(new Date(item.git_analyzed_at))}</span>}
            </p>}
            {item.rejection_reason && <section className={w.feedback}>
                <strong>Phản hồi từ nhà tuyển dụng</strong><p>{item.rejection_reason}</p>
            </section>}
            <SkillMatch skills={item.skills} />
            <div className={s.timeline}>
                <h3>Tiến trình ứng tuyển</h3>
                <Progress item={item} />
            </div>
            {error && <p className={s.error} role="alert">{error}</p>}
            <footer className={s.actions}>
                <Link to={generatePath(ROUTES.CANDIDATE.JOB_DETAIL, { id: item.job_id })}>
                    Xem tin tuyển dụng <ArrowUpRight size={17} aria-hidden />
                </Link>
                {item.status === "INTERVIEW_SCHEDULED" &&
                    <Link className="btn btn-primary" to={ROUTES.CANDIDATE.INTERVIEWS}>Xem lịch phỏng vấn</Link>}
                {["SUBMITTED", "REVIEWING", "SHORTLISTED"].includes(item.status) &&
                    <Button className={s.withdraw} loading={busy} onClick={withdraw}>Rút hồ sơ</Button>}
            </footer>
        </div>
    );
}

const jobsLink = <Link className="btn btn-primary" to={ROUTES.CANDIDATE.DASHBOARD}>
    Tìm việc làm <ArrowUpRight size={18} aria-hidden />
</Link>;

export default function CandidateApplications() {
    const { rows, error, loading, reload } = useRows<Submission>("applications");
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("");
    const [oldestFirst, setOldestFirst] = useState(false);
    const OrderIcon = oldestFirst ? ArrowUpNarrowWide : ArrowDownWideNarrow;
    const compact = useSyncExternalStore(subscribeLayout, () => compactLayout().matches);
    const term = query.trim().toLowerCase();
    const items = rows.filter(row => (!filter || filter === row.status)
        && [row.title, row.company].join(" ").toLowerCase().includes(term));
    if (oldestFirst) items.reverse();
    const selected = items.find(row => row.id === params.get("submission")) ?? (compact ? undefined : items[0]);
    const empty = !loading && !error && !rows.length;
    const close = () => setParams({}, { replace: true });
    const refresh = (
        <button className={s.reload} onClick={reload} aria-label="Tải lại hồ sơ" title="Tải lại hồ sơ">
            <RefreshCw size={17} aria-hidden />
        </button>
    );
    const details = selected && <Details key={selected.id} item={selected} onWithdraw={() => { close(); reload(); }} />;

    return (
        <section className={s.page} aria-labelledby="applications-title">
            <header className={s.heading}>
                <h1 id="applications-title">Hồ sơ đã nộp</h1>
                {empty ? refresh : jobsLink}
            </header>
            {loading ? (
                <div className={s.state} role="status">Đang tải hồ sơ…</div>
            ) : error ? (
                <div className={s.state} role="alert">
                    <TriangleAlert className={s.error} size={32} aria-hidden />
                    <h2>Không tải được hồ sơ</h2>
                    <p>{error}</p>
                    <Button variant="outline" onClick={reload}>Thử lại</Button>
                </div>
            ) : empty ? (
                <div className={s.state}>
                    <img src={illustration} alt="" width="184" height="128" />
                    <h2>Bạn chưa nộp hồ sơ nào</h2>
                    <p>Sau khi ứng tuyển, bạn có thể theo dõi từng hồ sơ và xem kết quả tại đây.</p>
                    {jobsLink}
                </div>
            ) : (
                <div className={s.workspace}>
                    <div className={s.list}>
                        <div className={s.toolbar}>
                            <label className={s.search}>
                                <Search size={18} aria-hidden />
                                <input type="search" aria-label="Tìm vị trí hoặc công ty" placeholder="Tìm vị trí hoặc công ty"
                                    value={query} onChange={e => setQuery(e.target.value)} />
                            </label>
                            <label className={s.filter}>
                                <select aria-label="Trạng thái ứng tuyển" value={filter} onChange={e => setFilter(e.target.value)}>
                                    <option value="">Tất cả trạng thái</option>
                                    {Object.entries(stages).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                                </select>
                                <ChevronDown size={16} aria-hidden />
                            </label>
                            {refresh}
                        </div>
                        {items.length ? <>
                            <div className={s.summary}>
                                <span role="status">{items.length} hồ sơ</span>
                                <button className={s.order} onClick={() => setOldestFirst(!oldestFirst)}
                                    aria-label={oldestFirst ? "Xếp hồ sơ mới nhất trước" : "Xếp hồ sơ cũ nhất trước"}>
                                    <OrderIcon size={16} aria-hidden />
                                    {oldestFirst ? "Cũ nhất trước" : "Mới nhất trước"}
                                </button>
                            </div>
                            <ul>
                                {items.map(item => (
                                    <li key={item.id}>
                                        <button className={s.row} aria-current={selected?.id === item.id ? "true" : undefined}
                                            aria-haspopup={compact ? "dialog" : undefined}
                                            onClick={() => setParams({ submission: item.id }, { replace: !compact && params.has("submission") })}>
                                            <CompanyMark company={item.company} />
                                            <span className={s.job}>
                                                <strong>{item.title}</strong>
                                                <span>{item.company}</span>
                                            </span>
                                            <span className={s.record}>
                                                <Status status={item.status} />
                                                <time dateTime={item.submitted_at}>Nộp {dateFormat.format(new Date(item.submitted_at))}</time>
                                            </span>
                                            <ChevronRight className={s.arrow} size={18} aria-hidden />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </> : <Empty title="Không có hồ sơ phù hợp" filtered onReset={() => { setQuery(""); setFilter(""); }} />}
                    </div>
                    {details && (compact
                        ? <Surface drawer title="Chi tiết hồ sơ" onClose={close}>{details}</Surface>
                        : <aside className={s.panel} aria-label="Chi tiết hồ sơ" aria-live="polite">{details}</aside>)}
                </div>
            )}
        </section>
    );
}
