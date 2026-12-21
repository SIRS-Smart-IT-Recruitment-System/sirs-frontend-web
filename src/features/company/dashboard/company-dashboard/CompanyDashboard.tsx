import { interviewDateTime } from "../../../workflow/interviewTime";
import { jobStats, submittedBetween } from "../../../workflow/insights";
import w from "../../../workflow/Workflow.module.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    BriefcaseBusiness,
    CalendarDays,
    ChartNoAxesColumn,
} from "lucide-react";
import { Avatar, Pagination } from "../../../../components/common";
import { ROUTES } from "../../../../routers/routePaths";
import { useRecruitment } from "../../recruitment/recruitment-data/useRecruitment";
import { dayKey, displayDate, searchable, upcomingInterviews } from "../../recruitment/recruitment-data/recruitmentUtils";
import { sampleStages } from "../../../../types/recruitmentTypes";
import PipelineSource from "../../recruitment/recruitment-ui/PipelineSource";
import { submissionStage } from "../../recruitment/recruitment-data/submissions";
import c from "../../recruitment/recruitment-ui/Console.module.css";
import { Empty, SearchField, Status } from "../../recruitment/recruitment-ui/RecruitmentUI";
import s from "../../recruitment/recruitment-ui/RecruitmentUI.module.css";

import { useRows, type Meeting, type Submission } from "../../../workflow/workflow";
import Applications from "../../../workflow/Applications";

export default function CompanyDashboard() {
    const { data, pipeline, directoryState } = useRecruitment();
    const live = useRows<Submission>(pipeline.enabled ? "" : "applications");
    const calendar = useRows<Meeting>(pipeline.enabled ? "" : "interviews");
    const [now] = useState(() => Date.now());
    const liveMeetings = calendar.rows.filter(m => m.status !== "CANCELLED" && Date.parse(m.ends_at) > now
        && Date.parse(m.starts_at) < now + 7 * 86400000).reverse();
    const applications = pipeline.enabled ? pipeline.submissions : [];
    const [days, setDays] = useState(30);
    const recent = submittedBetween(live.rows, dayKey(1 - days), dayKey());
    const performance = jobStats(recent, data.companyJobs ?? [], calendar.rows);
    const cohort = applications.filter(
        (a) => a.submitted >= dayKey(1 - days) && a.submitted <= dayKey()
    );
    const meetings = upcomingInterviews(data).filter((m) => m.date <= dayKey(6));
    const [group, setGroup] = useState("all");
    const [query, setQuery] = useState("");
    const [job, setJob] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const interviewed = new Set(
        data.interviews.filter((m) => m.status !== "Đã hủy").map((m) => m.applicationId)
    );
    const pool = cohort.filter(a => (!job || a.job === job)
        && (!status || submissionStage(a, pipeline.interviews) === status)
        && searchable([a.name, a.job].join(" ")).includes(searchable(query)));
    const groups = [
        { id: "all", label: "Tất cả", rows: pool },
        { id: "review", label: "Chờ xét duyệt", rows: pool.filter(a => submissionStage(a, pipeline.interviews) === "Chờ duyệt") },
        { id: "scheduled", label: "Đã xếp lịch", rows: pool.filter(a => interviewed.has(a.id)) },
    ];
    const rows = groups.find(item => item.id === group)!.rows;
    const current = Math.min(page, Math.max(1, Math.ceil(rows.length / 10)));
    const stages = [
        { label: "Đơn đã nhận", count: cohort.length },
        {
            label: "Đã xem xét",
            count: cohort.filter((a) => a.stage !== "Chờ duyệt" || interviewed.has(a.id)).length,
        },
        { label: "Có lịch phỏng vấn", count: cohort.filter((a) => interviewed.has(a.id)).length },
    ];
    const routes = ROUTES.RECRUITER;
    return (
        <>
            <div className={s.heading}>
                <div>
                    <h1>Tổng quan tuyển dụng</h1>
                    <p>Theo dõi hồ sơ cần xem xét và lịch hẹn trong tuần.</p>
                </div>
                <div className={s.actions}>
                    <PipelineSource />
                    <select
                        value={days}
                        aria-label="Kỳ thống kê hồ sơ"
                        onChange={(e) => { setDays(Number(e.target.value)); setPage(1); setJob(""); }}
                    >
                        {[7, 30, 90].map((d) => (
                            <option value={d} key={d}>
                                {d} ngày qua
                            </option>
                        ))}
                    </select>
                    <Link className={s.primaryLink} to={routes.JOB_CREATE}>
                        <BriefcaseBusiness size={16} />
                        Đăng tin tuyển dụng mới
                    </Link>
                </div>
            </div>
            <section className={c.metrics} aria-label="Số liệu tuyển dụng">
                <Link to={routes.CANDIDATES}>
                    <strong>{pipeline.enabled ? cohort.length : live.error || live.loading ? "—" : recent.length}</strong>
                    <span>Đơn mới trong {days} ngày</span>
                </Link>
                <Link to={routes.JOBS}>
                    <strong>{data.companyJobTotal ?? "—"}</strong>
                    <span>Tin tuyển dụng của doanh nghiệp</span>
                </Link>
                <Link to={routes.INTERVIEWS}>
                    <strong>{pipeline.enabled ? meetings.length : calendar.error || calendar.loading ? "—" : liveMeetings.length}</strong>
                    <span>Lịch trong 7 ngày tới</span>
                </Link>
            </section>
            {!pipeline.enabled && <>
                <section className={s.card}>
                    <header className={s.cardHead}>
                        <div>
                            <h2>Hiệu quả theo tin tuyển dụng</h2>
                            <p className={w.note}>Hồ sơ nộp trong {days} ngày qua · Tỷ lệ nhận = số được nhận / tổng hồ sơ.
                                Mỗi hồ sơ chỉ tính một lần dù đã qua nhiều vòng.</p>
                        </div>
                    </header>
                    {live.error || live.loading || !performance.length ?
                        <p className={s.periodNote}>{live.error || (live.loading ? "Đang tải thống kê…" : "Chưa có dữ liệu trong kỳ.")}</p> :
                        <div className={w.stats} role="region" aria-label="Hiệu quả theo tin" tabIndex={0}>
                            <table>
                                <thead><tr><th>Tin tuyển dụng</th><th>Hồ sơ</th><th>Đã phỏng vấn</th>
                                    <th>Đã từ chối</th><th>Đã rút</th><th>Được nhận</th><th>Tỷ lệ nhận</th></tr></thead>
                                <tbody>{performance.map(item => <tr key={item.id}>
                                    <th scope="row">{item.title}
                                        {performance.some(other => other.title === item.title && other.id !== item.id) &&
                                            <small> · {item.id.slice(0,8)}</small>}
                                    </th>
                                    <td data-label="Hồ sơ">{item.count}</td><td data-label="Đã phỏng vấn">{item.interviewed}</td><td data-label="Đã từ chối">{item.rejected}</td>
                                    <td data-label="Đã rút">{item.withdrawn}</td><td data-label="Được nhận">{item.accepted}</td>
                                    <td data-label="Tỷ lệ nhận"><strong>{item.count ? (item.accepted / item.count).toLocaleString("vi-VN",
                                        { style: "percent", maximumFractionDigits: 1 }) : "—"}</strong></td>
                                </tr>)}</tbody>
                            </table>
                        </div>}
                </section>
                <Applications onChange={live.reload} />
            </>}
            {pipeline.enabled && (
                <section className={c.ledger} aria-label="Hồ sơ đang xử lý">
                    <div className={c.body}>
                        <div className={s.segmented}>{groups.map(item => <button key={item.id} aria-pressed={group === item.id} onClick={() => { setGroup(item.id); setPage(1); }}>{item.label} · {item.rows.length}</button>)}</div>
                        <div className={c.tools}>
                            <SearchField label="Tìm ứng viên, vị trí" value={query} onChange={value => { setQuery(value); setPage(1); }} />
                            <select aria-label="Vị trí" value={job} onChange={e => { setJob(e.target.value); setPage(1); }}>
                                <option value="">Tất cả vị trí</option>
                                {[...new Set(cohort.map(a => a.job))].filter(Boolean).map(title => <option key={title}>{title}</option>)}
                            </select>
                            <select aria-label="Trạng thái hồ sơ" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
                                <option value="">Tất cả trạng thái</option>{sampleStages.map(stage => <option key={stage}>{stage}</option>)}
                            </select>
                        </div>
                    </div>
                    {rows.length ? <div className={c.tableScroll} tabIndex={0} role="region" aria-label="Bảng hồ sơ đang xử lý"><table><thead><tr><th>Ứng viên</th><th>Điểm Git</th><th>Ngày nộp</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                        <tbody>{rows.slice((current - 1) * 10, current * 10).map(a => <tr key={a.id}>
                            <td><div className={c.person}><Avatar size="sm" name={a.name}/><div><Link className={c.titleButton} to={routes.CANDIDATES + "?submission=" + encodeURIComponent(a.id)}>{a.name}</Link><small>{a.job}</small></div></div></td>
                            <td>{a.gitScore ?? "—"}</td>
                            <td>{displayDate(a.submitted)}</td>
                            <td><Status value={submissionStage(a, pipeline.interviews)} /></td>
                            <td>{!interviewed.has(a.id) && a.stage !== "Đã từ chối" ? <Link className={s.textButton} to={routes.INTERVIEWS + "?schedule=" + encodeURIComponent(a.id)}>Xếp lịch</Link> : <Link className={s.textButton} to={routes.CANDIDATES + "?submission=" + encodeURIComponent(a.id)}>Xem đơn</Link>}</td>
                        </tr>)}</tbody></table></div> : <Empty title="Không có hồ sơ trong danh sách này" />}
                    <footer className={c.foot}><small>{rows.length} đơn ứng tuyển</small><Pagination currentPage={current} totalPages={Math.ceil(rows.length / 10)} onPageChange={setPage} /></footer>
                </section>
            )}
            <section className={s.card}>
                <header className={s.cardHead}>
                    <div>
                        <h2>Lịch phỏng vấn sắp tới</h2>
                        <small>Trong 7 ngày tới · GMT+7</small>
                    </div>
                    <Link to={routes.INTERVIEWS}>Xem lịch →</Link>
                </header>
                {!pipeline.enabled && (calendar.error ? <p role="alert">{calendar.error}</p> :
                    calendar.loading ? <p>Đang tải lịch…</p> : !liveMeetings.length ? <p>Chưa có lịch trong 7 ngày tới.</p> :
                    liveMeetings.slice(0,4).map(m => <Link key={m.id} className={s.listRow} to={routes.INTERVIEWS + "?detail=" + m.id}>
                        <strong>{m.candidate_name} · {m.round}</strong><span>{interviewDateTime(m.starts_at)}</span>
                    </Link>))}
                {pipeline.enabled && meetings.slice(0, 4).map((m) => {
                    const a = applications.find(a => a.id === m.applicationId) ?? data.applications.find(a => a.id === m.applicationId);
                    return (
                        <Link
                            key={m.id}
                            className={s.listRow}
                            to={routes.INTERVIEWS + "?detail=" + encodeURIComponent(m.id)}
                        >
                            <div className={s.time}>
                                <b>{m.start}</b>
                                <small>{displayDate(m.date).slice(0, 5)}</small>
                            </div>
                            <div>
                                <strong>
                                    {a?.name} · {m.round}
                                </strong>
                                <small>
                                    {m.jobAtScheduling ?? a?.job} · {m.panel.join(", ")}
                                </small>
                            </div>
                            <ArrowRight size={16} />
                        </Link>
                    );
                })}
                {pipeline.enabled && !meetings.length && <div className={s.inlineEmpty}><CalendarDays size={24} /><p>{directoryState === "loading" ? "Đang tải lịch trong phiên…" : directoryState === "error" ? "Chưa tải đủ lịch trong phiên." : "Chưa có lịch hẹn trong 7 ngày tới."}</p>
                    {[...applications, ...data.applications].some(a => a.stage !== "Đã từ chối") && <Link className={s.textButton} to={routes.INTERVIEWS + "?schedule=new"}>Lên lịch phỏng vấn →</Link>}</div>}
            </section>
            {pipeline.enabled && <details className={s.card}>
                <summary className={s.disclosure}><ChartNoAxesColumn size={18} /> Tiến trình tuyển dụng</summary>
                <p className={s.periodNote}>Theo các đơn đã nộp trong {days} ngày qua và lịch trong phiên.</p>
                <div className={s.pipeline}>
                    {stages.map((stage) => (
                        <div key={stage.label}>
                            <small>{stage.label}</small>
                            <strong>{stage.count}</strong>
                            <progress
                                aria-label={stage.label}
                                max={cohort.length || 1}
                                value={stage.count}
                            />
                            <small>
                                {cohort.length
                                    ? Math.round((100 * stage.count) / cohort.length) + "% hồ sơ"
                                    : "Chưa có hồ sơ trong kỳ"}
                            </small>
                        </div>
                    ))}
                </div>
            </details>}
        </>
    );
}
