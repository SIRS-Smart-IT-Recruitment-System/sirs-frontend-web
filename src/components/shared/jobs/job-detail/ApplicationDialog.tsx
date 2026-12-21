import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GitBranch, RefreshCw, ShieldCheck } from "lucide-react";
import { ROUTES } from "../../../../routers/routePaths";
import { submitApplication, type ApplicationCv } from "../../../../services/applicationService";
import { gitAnalysisService, type GitVerificationReport } from "../../../../services/gitAnalysisService";
import type { JobPreview } from "../../../../types/jobTypes";
import Button from "../../../common/button/Button";
import FileUpload from "../../../common/file-upload/FileUpload";
import Modal from "../../../common/modal/Modal";
import type { Skills } from "../../../../features/workflow/insights";
import SkillMatch from "../../../../features/workflow/SkillMatch";
import w from "../../../../features/workflow/Workflow.module.css";
import { reportChoices } from "./reportChoices";
import s from "./JobDetail.module.css";

function Preview({ report }: { report: GitVerificationReport }) {
    return <details className={s.reportPreview}>
        <summary>Xem báo cáo đã chọn</summary>
        <dl>
            <div><dt>Đóng góp</dt><dd>{report.contributionScore} / 35</dd></div>
            <div><dt>Thực hành kỹ thuật</dt><dd>{report.bestPracticeScore} / 30</dd></div>
            <div><dt>Tính nhất quán</dt><dd>{report.consistencyScore} / 20</dd></div>
            <div><dt>Độ phức tạp</dt><dd>{report.complexityScore} / 15</dd></div>
        </dl>
        {report.evaluatedRepositories?.map(repo => <p key={repo.id}>
            {repo.fullName}{repo.candidateCommitCount != null && " · " + repo.candidateCommitCount + " commit"}
        </p>)}
    </details>;
}

export default function ApplicationDialog({ job, skills, onClose }: { job: JobPreview; skills?: Skills; onClose: () => void }) {
    const navigate = useNavigate();
    const [cv, setCv] = useState<ApplicationCv | null>(null);
    const [share, setShare] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [reports, setReports] = useState<GitVerificationReport[]>([]);
    const [offset, setOffset] = useState(0);
    const [nextOffset, setNextOffset] = useState(0);
    const [loadState, setLoadState] = useState<"loading" | "error" | "more" | "done">("loading");
    const loading = !reports.length && loadState === "loading";
    const failed = !reports.length && loadState === "error";
    // undefined requires a choice. An empty string means the applicant is sending the CV alone.
    const [choice, setChoice] = useState<string>();
    const options = useMemo(() => reportChoices(reports, job.technologies), [reports, job.technologies]);
    const selectedId = choice ?? (loading || failed ? undefined : options[0]?.report.id ?? "");
    const selected = options.find(option => option.report.id === selectedId)?.report;

    useEffect(() => {
        const controller = new AbortController();
        gitAnalysisService.getMyCompletedReports(offset, controller.signal).then(data => {
            if (controller.signal.aborted) return;
            setReports(previous => {
                const rows = offset ? [...previous, ...data.reports] : data.reports;
                return [...new Map(rows.map(report => [report.id, report])).values()];
            });
            setNextOffset(offset + data.reports.length);
            setLoadState(data.hasMore && data.reports.length ? "more" : "done");
        }).catch(() => {
            if (!controller.signal.aborted) setLoadState("error");
        });
        return () => controller.abort();
    }, [attempt, offset]);

    function reload() {
        setReports([]);
        setOffset(0);
        setLoadState("loading");
        setChoice(undefined);
        setError("");
        setAttempt(value => value + 1);
    }

    function changeFile(file?: File) {
        setCv(file?.size ? { file } : null);
        setError(file?.size === 0 ? "Tệp CV trống. Vui lòng chọn tệp PDF khác." : "");
    }

    async function apply() {
        if (!cv || selectedId === undefined || sending) return;
        setSending(true);
        setError("");
        try {
            const result = await submitApplication(job.id, cv, selectedId, share ? skills?.matched : undefined);
            if ("error" in result) {
                setCv(result.cv);
                setError(result.error);
            } else {
                navigate(ROUTES.CANDIDATE.APPLICATIONS + "?submission=" + encodeURIComponent(result.id));
            }
        } finally { setSending(false); }
    }

    return <Modal isOpen onClose={() => { if (!sending) onClose(); }} title="Nộp CV ứng tuyển" className={s.dialog}>
        <div className={s.previewApplyForm}>
            <div className={s.upload}>
                <div><strong>{job.title}</strong><p>PDF · Tối đa 5 MB</p></div>
                <FileUpload label={cv ? "Đổi CV" : "Chọn tệp CV"} extensions={[".pdf"]} disabled={sending}
                    maxSizeBytes={5 * 1024 * 1024} onSelect={changeFile} onInvalid={changeFile} />
            </div>
            {cv && <div className={s.selectedFile}>
                <span className={s.fileBadge}>CV</span>
                <span><strong>{cv.file.name}</strong><small>{Math.ceil(cv.file.size / 1024)} KB</small></span>
            </div>}
            {skills && <div>
                <SkillMatch skills={skills} />
                <label className={w.choice}>
                    <input type="checkbox" checked={share} disabled={sending} onChange={e => setShare(e.target.checked)} />
                    Gửi kết quả đối chiếu này cùng CV
                </label>
            </div>}
            <fieldset className={s.reportPicker} disabled={sending}>
                <legend><GitBranch size={18} aria-hidden /> Báo cáo Git</legend>
                {loading ? <p role="status">Đang tải báo cáo Git…</p> : <>
                    <button type="button" className={s.refresh} onClick={reload}>
                        <RefreshCw size={14} aria-hidden /> Tải lại
                    </button>
                    {failed ? <p role="alert">Chưa tải được báo cáo Git. Hãy tải lại hoặc chọn chỉ gửi CV.</p>
                        : !options.length && <p>Chưa có báo cáo Git hoàn tất. Bạn vẫn có thể nộp CV.</p>}
                    {!!options.length && <div className={s.choices}>
                        {options.map(({ report, languages, matches, stale }, index) =>
                            <label className={s.choice} key={report.id}>
                                <input type="radio" name="gitReport" checked={selectedId === report.id}
                                    onChange={() => { setChoice(report.id); setError(""); }} />
                                <span>
                                    <span className={s.scoreLine}>
                                        <strong>{report.overallScore.toLocaleString("vi-VN")}<small> / 100</small></strong>
                                        {index === 0 && options.length > 1 && <b>Cao nhất</b>}
                                        {report.analyzedAt && <time dateTime={report.analyzedAt}>
                                            {new Date(report.analyzedAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}
                                        </time>}
                                    </span>
                                    <span>{[languages.join(", "), report.evaluatedRepositories?.length
                                        ? report.evaluatedRepositories.length + " kho mã" : ""].filter(Boolean).join(" · ")}</span>
                                    {!!matches.length && <span className={s.matches}>Trùng với tin tuyển dụng · {matches.join(", ")}</span>}
                                    {stale && <span>Đã hơn 90 ngày. Bạn nên chấm lại để cập nhật.</span>}
                                </span>
                            </label>)}
                        {loadState !== "done" && <button type="button" className={s.more}
                            disabled={loadState === "loading"} onClick={() => {
                                setLoadState("loading");
                                if (loadState === "error") setAttempt(value => value + 1);
                                else setOffset(nextOffset);
                            }}>
                            {loadState === "error" ? "Thử tải thêm" : loadState === "loading" ? "Đang tải…" : "Xem thêm báo cáo"}
                        </button>}
                    </div>}
                    {selected && <Preview key={selected.id} report={selected} />}
                    {(failed || options.length > 0) && <label className={s.cvOnly}>
                        <input type="radio" name="gitReport" checked={choice === ""}
                            onChange={() => { setChoice(""); setError(""); }} /> Chỉ gửi CV
                    </label>}
                </>}
            </fieldset>
            {selectedId !== undefined && <p className={s.applyApiNote}>
                <ShieldCheck size={16} aria-hidden />
                {selected ? "Bạn sẽ gửi CV và báo cáo Git đã chọn. Chấm lại Git sau khi nộp sẽ không thay đổi hồ sơ này."
                    : "Bạn đang gửi CV không kèm báo cáo Git. Chấm điểm sau này sẽ không thay đổi hồ sơ này."}
            </p>}
            {error && <div className={s.applyError} role="alert">
                {error}
                {cv?.key && <Link to={ROUTES.CANDIDATE.APPLICATIONS}>Xem hồ sơ đã nộp</Link>}
            </div>}
            <div className={s.applyModalFooter}>
                <Button type="button" variant="outline" onClick={onClose} disabled={sending}>Đóng</Button>
                <Button type="button" onClick={apply} loading={sending} disabled={!cv || selectedId === undefined}>
                    {cv?.key ? "Thử nộp lại" : "Xác nhận nộp hồ sơ"}
                </Button>
            </div>
        </div>
    </Modal>;
}
