import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../../components/common";
import api, { apiErrorMessage } from "../../services/api";
import { ROUTES } from "../../routers/routePaths";
import { Empty, SearchField, Status, Surface } from "../company/recruitment/recruitment-ui/RecruitmentUI";
import c from "../company/recruitment/recruitment-ui/Console.module.css";
import s from "../company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import w from "./Workflow.module.css";
import { dateTime, stages, useRows, type Stage, type Submission } from "./workflow";

export function Documents({ path }: { path: string }) {
    const [note, setNote] = useState("");
    const [cv, setCv] = useState("");
    const [report, setReport] = useState<Record<string, number> | null>(null);
    async function read(kind: "git" | "cv") {
        setNote("");
        try {
            const { data } = await api.get("/api/v1/" + path + "/documents/" + kind);
            if (kind === "cv") {
                if (new URL(data.previewUrl).protocol !== "https:") throw new Error();
                setCv(data.previewUrl);
            } else setReport(data);
        } catch { setNote(kind === "git" ? "Chưa lấy được báo cáo Git." : "Không mở được CV đã nộp."); }
    }
    return <>
        <div className={c.tools}>
            {cv ? <a className={s.primaryLink} href={cv} target="_blank" rel="noreferrer">Mở CV PDF ↗</a>
                : <Button variant="outline" onClick={() => read("cv")}>Lấy liên kết CV</Button>}
            <Button variant="outline" onClick={() => read("git")}>Báo cáo Git</Button>
        </div>
        {note && <p role="status">{note}</p>}
        {report && <dl className={c.info}>
            {Object.entries({ overallScore: "Điểm tổng", contributionScore: "Đóng góp", bestPracticeScore: "Thực hành", consistencyScore: "Tính ổn định", complexityScore: "Độ phức tạp" }).map(([k, v]) =>
                <div key={k}><dt>{v}</dt><dd>{report[k] ?? "—"}</dd></div>)}
        </dl>}
    </>;
}

export default function Applications({ candidate = false }: { candidate?: boolean }) {
    const { rows, error, loading, reload } = useRows<Submission>("applications");
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const selected = rows.find(a => a.id === params.get("submission"));
    const items = rows.filter(a => (!filter || filter === a.status) &&
        [a.name, a.title, a.company].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
    async function move(status: Stage) {
        if (!selected || busy) return;
        if (status === "WITHDRAWN" && !window.confirm("Rút hồ sơ đã nộp? Bạn sẽ không thể nộp lại cho tin này.")) return;
        setBusy(true);
        setMessage("");
        try {
            await api.patch("/api/v1/applications/" + selected.id, { status });
            setParams({});
            reload();
        } catch (e) { setMessage(apiErrorMessage(e, "Chưa cập nhật được trạng thái.")); }
        finally { setBusy(false); }
    }
    return <section className={c.ledger}>
        <header className={c.body}>
            <h2>{candidate ? "Hồ sơ đã nộp" : "Đơn ứng tuyển"}</h2>
            <div className={c.tools}>
                <SearchField label={candidate ? "Tìm công ty, vị trí" : "Tìm ứng viên, vị trí"} value={query} onChange={setQuery} />
                <select aria-label="Trạng thái ứng tuyển" className={w.select} value={filter} onChange={e => setFilter(e.target.value)}>
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(stages).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
                <Button variant="outline" onClick={reload}>Tải lại</Button>
            </div>
        </header>
        {loading ? <p className={c.body} role="status">Đang tải hồ sơ…</p> : error ? <p role="alert" className={c.body}>{error}</p>
            : items.length ? <div className={c.tableScroll} tabIndex={0} role="region" aria-label="Hồ sơ ứng tuyển">
                <table><thead><tr><th>{candidate ? "Công ty" : "Ứng viên"}</th><th>Vị trí</th><th>Cập nhật</th><th>Trạng thái</th></tr></thead>
                    <tbody>{items.map(a => <tr key={a.id}><td><button className={c.titleButton}
                        onClick={() => { setMessage(""); setParams({ submission: a.id }); }}>{(candidate ? a.company : a.name) || "Xem đơn"}</button></td>
                        <td>{a.title}</td><td>{dateTime(a.updated_at)}</td><td><Status value={stages[a.status]} /></td></tr>)}</tbody>
                </table>
            </div> : <Empty title={rows.length ? "Không có hồ sơ phù hợp" : "Chưa có đơn ứng tuyển"} />}
        {selected && <Surface drawer title={selected.title} onClose={() => setParams({})}>
            <h3>{candidate ? selected.company : selected.name}</h3>
            <Status value={stages[selected.status]} />
            <p>Nộp lúc {dateTime(selected.submitted_at)}</p>
            {!candidate && selected.status !== "WITHDRAWN" && <Documents path={"applications/" + selected.id} />}
            {message && <p role="alert">{message}</p>}
            <div className={s.actions}>
                {candidate ? ["SUBMITTED","REVIEWING","SHORTLISTED"].includes(selected.status) &&
                    <Button loading={busy} variant="danger" onClick={() => move("WITHDRAWN")}>Rút hồ sơ</Button> : <>
                    {selected.status === "SUBMITTED" && <Button loading={busy} onClick={() => move("REVIEWING")}>Bắt đầu xem xét</Button>}
                    {selected.status === "REVIEWING" && <Button loading={busy} onClick={() => move("SHORTLISTED")}>Duyệt CV</Button>}
                    {["SHORTLISTED","INTERVIEW_SCHEDULED","INTERVIEWED"].includes(selected.status) &&
                        <Link className={s.primaryLink} to={ROUTES.RECRUITER.INTERVIEWS + "?schedule=" + selected.id}>
                            {selected.status === "SHORTLISTED" ? "Xếp lịch phỏng vấn" : "Xem phỏng vấn"}</Link>}
                    {selected.status === "INTERVIEWED" && <>
                        <Button disabled={busy} onClick={() => move("ACCEPTED")}>Chấp nhận</Button>
                        <Button disabled={busy} variant="outline" onClick={() => move("REJECTED")}>Từ chối</Button>
                    </>}
                </>}
            </div>
        </Surface>}
    </section>;
}
