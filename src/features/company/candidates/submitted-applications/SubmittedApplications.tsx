import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, Pagination } from "../../../../components/common";
import { ROUTES } from "../../../../routers/routePaths";
import { displayDate, searchable } from "../../recruitment/recruitment-data/recruitmentUtils";
import { sampleStages } from "../../../../types/recruitmentTypes";
import { Empty, SearchField, Status, Surface } from "../../recruitment/recruitment-ui/RecruitmentUI";
import { submissionStage } from "../../recruitment/recruitment-data/submissions";
import { useRecruitment } from "../../recruitment/recruitment-data/useRecruitment";
import PipelineSource from "../../recruitment/recruitment-ui/PipelineSource";
import c from "../../recruitment/recruitment-ui/Console.module.css";
import s from "../../recruitment/recruitment-ui/RecruitmentUI.module.css";

export default function SubmittedApplications() {
    const { pipeline, review } = useRecruitment();
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState("");
    const [stage, setStage] = useState("");
    const [page, setPage] = useState(1);
    const [error, setError] = useState("");
    const items = pipeline.enabled ? pipeline.submissions : [];
    const filtered = items.filter(item =>
        (!stage || submissionStage(item, pipeline.interviews) === stage) &&
        searchable(item.name + " " + item.job).includes(searchable(query))
    ).sort((a, b) => b.submitted.localeCompare(a.submitted));
    const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 25)));
    const selected = items.find(item => item.id === params.get("submission"));
    const meeting = selected && pipeline.interviews.find(m => m.applicationId === selected.id && m.status !== "Đã hủy");
    function decide(next: "Đã duyệt CV" | "Đã từ chối") {
        if (!selected) return;
        try { review(selected.id, next); setError(""); }
        catch { setError("Không lưu được trạng thái. Vui lòng thử lại."); }
    }
    return <>
        <section className={c.ledger} aria-label="Danh sách đơn ứng tuyển">
            <div className={c.body}><h2>Đơn ứng tuyển</h2>
                <div className={c.tools}><SearchField label="Tìm người nộp hoặc vị trí đã nộp" value={query} onChange={v => { setQuery(v); setPage(1); }} />
                    <select aria-label="Lọc trạng thái đơn" value={stage} onChange={e => { setStage(e.target.value); setPage(1); }}>
                        <option value="">Tất cả trạng thái</option>{sampleStages.map(value => <option key={value}>{value}</option>)}
                    </select>
                    <PipelineSource />
                </div>
            </div>
            {filtered.length > 0 ? (
                <>
                    <div className={c.tableScroll} tabIndex={0} role="region" aria-label="Bảng đơn ứng tuyển">
                        <table>
                            <thead><tr><th>Ứng viên</th><th>Vị trí đã nộp</th><th>Ngày nộp</th><th>Điểm Git</th><th>Trạng thái</th></tr></thead>
                            <tbody>{filtered.slice((current - 1) * 25, current * 25).map(item => <tr key={item.id}>
                                <td><button className={c.titleButton} onClick={() => { setError(""); setParams({tab:"submitted", submission:item.id}); }}>{item.name}</button></td>
                                <td>{item.job}</td><td>{displayDate(item.submitted)}</td><td>{item.gitScore ?? "—"}</td>
                                <td><Status value={submissionStage(item, pipeline.interviews)} /></td>
                            </tr>)}</tbody>
                        </table>
                    </div>
                    <footer className={c.foot}>
                        <small>{filtered.length} đơn ứng tuyển</small>
                        <Pagination currentPage={current} totalPages={Math.ceil(filtered.length / 25)} onPageChange={setPage} />
                    </footer>
                </>
            ) : (
                <Empty
                    title={!pipeline.enabled ? "Chưa có nguồn dữ liệu đơn của doanh nghiệp" : "Không có đơn phù hợp"}
                    filtered={pipeline.enabled && Boolean(query || stage)}
                    onReset={() => { setQuery(""); setStage(""); setPage(1); }}
                />
            )}
        </section>
        {selected && <Surface drawer title="Chi tiết đơn ứng tuyển" onClose={() => setParams({tab:"submitted"}, {replace:true})}>
            <h3>{selected.name}</h3><Status value={submissionStage(selected, pipeline.interviews)} />
            <dl className={s.details}>
                <dt>Vị trí đã nộp</dt><dd>{selected.job}</dd>
                <dt>Ngày nộp</dt><dd>{displayDate(selected.submitted)}</dd>
                <dt>CV đã nộp</dt><dd><a className={s.textButton} href={selected.cv.url} target="_blank" rel="noreferrer">{selected.cv.name} ↗</a></dd>
                <dt>Điểm Git</dt><dd>{selected.gitScore ?? "Chưa có báo cáo"}</dd>
            </dl>
            {error && <p role="alert">{error}</p>}
            <div className={s.actions}>
                {selected.stage === "Chờ duyệt" && !meeting && <Button onClick={() => decide("Đã duyệt CV")}>Duyệt CV</Button>}
                {selected.stage !== "Đã từ chối" && !meeting && <Button variant="outline" onClick={() => decide("Đã từ chối")}>Từ chối</Button>}
                {selected.stage !== "Đã từ chối" && <Link className={s.primaryLink} to={ROUTES.RECRUITER.INTERVIEWS + "?" + new URLSearchParams(meeting ? {detail:meeting.id} : {schedule:selected.id})}>
                    {meeting ? "Xem lịch phỏng vấn" : "Chuyển sang phỏng vấn"}
                </Link>}
            </div>
        </Surface>}
    </>;
}
