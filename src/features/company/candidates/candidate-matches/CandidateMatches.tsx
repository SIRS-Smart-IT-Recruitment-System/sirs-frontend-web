import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarPlus, UserSearch } from "lucide-react";
import { ROUTES } from "../../../../routers/routePaths";
import { Avatar, Pagination } from "../../../../components/common";
import { useRecruitment } from "../../recruitment/recruitment-data/useRecruitment";
import { displayDate, searchable } from "../../recruitment/recruitment-data/recruitmentUtils";
import { type Application } from "../../../../types/recruitmentTypes";
import { Empty, SearchField } from "../../recruitment/recruitment-ui/RecruitmentUI";
import Applications from "../../../workflow/Applications";
import review from "../../../workflow/Applications.module.css";
import SubmittedApplications from "../submitted-applications/SubmittedApplications";
import ApplicationPanel from "../application-panel/ApplicationPanel";
import s from "../../recruitment/recruitment-ui/RecruitmentUI.module.css";
import c from "../../recruitment/recruitment-ui/Console.module.css";

const groups = [
    { id: "all", label: "Tất cả hồ sơ", includes: () => true },
    { id: "matched", label: "Phù hợp", includes: (a: Application) => a.isRelevant },
    { id: "high", label: "Khớp từ 75%", includes: (a: Application) => a.matchScore >= 75 },
    { id: "pending", label: "Git đang phân tích", includes: (a: Application) => a.gitReport.state === "processing" },
    { id: "git", label: "Đã thẩm định Git", includes: (a: Application) => a.gitReport.state === "available" },
] as const;
const gitScore = (a: Application) => a.gitReport.state === "available" ? a.gitReport.score : -1;

export default function CandidateMatches() {
    const [params, setParams] = useSearchParams();
    const { directoryState, retryDirectory, pipeline } = useRecruitment();
    const matched = params.get("tab") === "matched" || params.has("detail") || params.has("job") || params.has("q");
    return <>
        <header className={review.heading}>
            <h1>Quản lý ứng viên</h1>
            <nav aria-label="Loại danh sách ứng viên">
                <button aria-pressed={!matched} onClick={() => setParams({tab:"submitted"})}>Đã ứng tuyển</button>
                <button aria-pressed={matched} onClick={() => setParams({tab:"matched"})}>Ứng viên phù hợp</button>
            </nav>
        </header>
        {!matched && (pipeline.enabled ? <SubmittedApplications /> : <Applications />)}
        {matched && directoryState === "ready" && <MatchedCandidates />}
        {matched && directoryState === "loading" && <p role="status">Đang tải danh sách đối sánh Git…</p>}
        {matched && directoryState === "error" && <section className={s.state} role="alert">
            <h2>Không thể tải danh sách đối sánh Git</h2>
            <button className={s.textButton} onClick={retryDirectory}>Thử lại</button>
        </section>}
    </>;
}

function MatchedCandidates() {
    const { pipeline, data: { applications, openJobs, jobSource, interviews } } = useRecruitment();
    const [params, setParams] = useSearchParams();
    const query = params.get("q") ?? "";
    const [focusId, setFocusId] = useState("");
    function updateParam(key: string, value: string) {
        setParams(previous => {
            const next = new URLSearchParams(previous);
            next.set("tab", "matched");
            if (value) next.set(key, value); else next.delete(key);
            return next;
        }, { replace: true });
    }
    const job = params.get("job") ?? "";
    const [group, setGroup] = useState<typeof groups[number]>(groups[0]);
    const [order, setOrder] = useState("match");
    const [page, setPage] = useState(1);
    const [size, setSize] = useState(25);

    const index = useMemo(() => applications.map(item => ({
        item, text: searchable([item.name, item.job, item.matchedJobTitle, ...item.skills, ...item.matchedSkills].join(" ")),
    })), [applications]);
    const pool = useMemo(() => {
        const term = searchable(query);
        return index.filter(({ item, text }) => (!job || item.matchedJobTitle === job || item.job === job) && text.includes(term)).map(entry => entry.item);
    }, [index, job, query]);
    const filtered = useMemo(() => pool.filter(group.includes).sort((a, b) =>
        order === "newest" ? b.submitted.localeCompare(a.submitted)
            : order === "git" ? gitScore(b) - gitScore(a) : b.matchScore - a.matchScore || gitScore(b) - gitScore(a)
    ), [pool, group, order]);
    const pages = Math.ceil(filtered.length / size);
    const current = Math.min(page, Math.max(pages, 1));
    const start = (current - 1) * size;
    const selected = applications.find(a => a.id === params.get("detail"));
    function reset() {
        setParams({ tab: "matched" });
        setGroup(groups[0]);
        setOrder("match");
        setPage(1);
    }

    const visible = filtered.slice(start, start + size);
    const focused = visible.find(a => a.id === focusId) ?? visible[0];
    const meetingByApplicant = new Map(interviews.filter(m => m.status !== "Đã hủy").map(m => [m.applicationId, m]));
    function scheduleLink(a: Application) {
        if (!pipeline.enabled) return null;
        const meeting = meetingByApplicant.get(a.id);
        if (!meeting && a.stage === "Đã từ chối") return null;
        return <Link className={s.primaryLink} to={ROUTES.RECRUITER.INTERVIEWS + "?" + new URLSearchParams(meeting ? {detail: meeting.id} : {schedule: a.id})}>
            <CalendarPlus size={15} />{meeting ? "Xem lịch hẹn" : "Xếp lịch phỏng vấn"}
        </Link>;
    }
    const reports = applications.filter(a => a.gitReport.state === "available");
    return <>
        <section className={c.metrics} aria-label="Số liệu ứng viên phù hợp">
            <div><strong>{applications.filter(a => a.matchScore >= 75).length}</strong><span>Hồ sơ khớp cao</span></div>
            <div><strong>{openJobs.length}</strong><span>Vị trí đang mở</span></div>
            <div><strong>{reports.length ? Math.round(reports.reduce((sum, a) => sum + gitScore(a), 0) / reports.length) + "/100" : "—"}</strong><span>Điểm Git trung bình</span></div>
        </section>
        <section className={c.filters} aria-label="Bộ lọc ứng viên">
            <div className={s.segmented} aria-label="Nhóm hồ sơ">
                {groups.map(g => <button key={g.id} aria-pressed={group.id === g.id} onClick={() => { setGroup(g); setPage(1); }}>
                    {g.label} · {pool.filter(g.includes).length}
                </button>)}
            </div>
            <div className={c.tools}>
                <SearchField label="Tìm tên GitHub, vị trí hoặc kỹ năng" value={query} onChange={v => { updateParam("q", v); setPage(1); }} />
                <select aria-label="Vị trí tuyển dụng" value={job} onChange={e => { updateParam("job", e.target.value); setPage(1); }}>
                    <option value="">Tất cả vị trí</option>
                    {[...new Set([...openJobs, ...(job ? [job] : [])])].map(j => <option key={j}>{j}</option>)}
                </select>
                <select aria-label="Sắp xếp" value={order} onChange={e => { setOrder(e.target.value); setPage(1); }}>
                    <option value="match">Độ phù hợp cao nhất</option><option value="git">Điểm Git cao nhất</option><option value="newest">Mới cập nhật</option>
                </select>
                {(query || job || group.id !== "all" || order !== "match") && <button className={s.textButton} onClick={reset}>Xóa bộ lọc</button>}
            </div>
        </section>
        {focused ? <div className={c.split}><section className={c.stream} aria-label="Danh sách ứng viên">
            {visible.map(a => <article className={c.interactiveRecord} key={a.id} data-selected={focused.id === a.id}>
                <div className={c.body}><div className={c.row}>
                    <div className={c.person}><Avatar name={a.name} /><div>
                        <h3><button className={`${c.titleButton} ${c.cardAction}`} onClick={() => setFocusId(a.id)} aria-pressed={focused.id === a.id}>{a.name}</button></h3>
                        <small>{a.matchedJobTitle || a.job}</small>
                    </div></div>
                    <div><strong className={c.pill}>{a.isRelevant ? "Khớp " + a.matchScore + "%" : "Chưa khớp"}</strong>
                    <p className={c.score}>Git · {gitScore(a) >= 0 ? gitScore(a) + "/100" : a.gitReport.state === "processing" ? "Đang phân tích" : "Chưa có"}</p></div>
                </div><div className={c.chips}>{a.skills.slice(0, 5).map(skill => <span key={skill}>{skill}</span>)}</div></div>
                <footer className={c.foot}><small>Cập nhật {displayDate(a.submitted)}</small>
                    <div className={c.tools}>{scheduleLink(a)}
                    <button className={s.textButton} aria-label={"Xem hồ sơ " + a.name} onClick={() => updateParam("detail", a.id)}>Xem hồ sơ →</button></div>
                </footer>
            </article>)}
            <footer className={c.foot}>
                <label>Mỗi trang <select aria-label="Hồ sơ mỗi trang" value={size} onChange={e => { setSize(Number(e.target.value)); setPage(1); }}>
                    {[10, 25, 50].map(n => <option key={n}>{n}</option>)}
                </select></label>
                <small aria-live="polite">{start + 1}–{Math.min(start + size, filtered.length)} / {filtered.length} hồ sơ</small>
                <Pagination currentPage={current} totalPages={pages} onPageChange={setPage} />
            </footer>
        </section><aside className={c.inspector} aria-label="Thông tin ứng viên">
            <h2><UserSearch size={17} /> Thông tin ứng viên</h2>
            <div className={c.person}><Avatar name={focused.name} /><strong>{focused.name}</strong></div>
            <dl className={c.info}>
                <div><dt>Vị trí</dt><dd>{focused.matchedJobTitle || focused.job}</dd></div>
                <div><dt>Độ phù hợp</dt><dd>{focused.isRelevant ? focused.matchScore + "%" : "—"}</dd></div>
                <div><dt>Trạng thái hồ sơ</dt><dd>{meetingByApplicant.has(focused.id) ? "Phỏng vấn" : focused.stage}</dd></div>
                <div><dt>Điểm Git</dt><dd>{gitScore(focused) >= 0 ? gitScore(focused) + "/100" : "—"}</dd></div>
            </dl>
            {scheduleLink(focused)}
            <small>{jobSource ?? "Danh sách vị trí trong phiên"}</small>
        </aside></div> : <Empty title={applications.length ? "Không có hồ sơ phù hợp bộ lọc" : "Chưa có hồ sơ Git"} filtered={!!applications.length} onReset={reset} />}
        {selected && <ApplicationPanel key={selected.id} item={selected} onClose={() => updateParam("detail", "")} />}
    </>;
}
