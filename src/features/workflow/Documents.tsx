import ReportMetrics from "../candidate/git-verification/verification-report/report-metrics/ReportMetrics";
import GitFeedback from "../candidate/git-verification/verification-report/GitFeedback";
import { parseSummary } from "../candidate/git-verification/verification-report/reportSummary";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ExternalLink, Eye, FileText, GitBranch, X } from "lucide-react";
import { isAxiosError } from "axios";
import api from "../../services/api";
import CvDocumentPreview from "../candidate/profile/uploaded-cv-preview/CvDocumentPreview";
import s from "./Applications.module.css";

const metrics = [
    ["contributionScore", "Đóng góp", 35],
    ["bestPracticeScore", "Thực hành kỹ thuật", 30],
    ["consistencyScore", "Tính nhất quán", 20],
    ["complexityScore", "Độ phức tạp", 15],
] as const;
type Report = Partial<Record<typeof metrics[number][0] | "overallScore", number>> & {
    status?: string; summaryJson?: string;
    analyzedAt?: string;
    recovered?: boolean;
    evaluatedRepositories?: { fullName: string; primaryLanguage?: string; candidateCommitCount?: number }[];
};
const format = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const score = (value?: number) => typeof value === "number" && Number.isFinite(value) ? format.format(value) : "—";

function GitReport({ path, preview }: { path: string; preview?: React.ReactNode }) {
    const [report, setReport] = useState<Report>();
    const [message, setMessage] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [missing, setMissing] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        api.get<Report>(path, { signal, timeout: 12000 }).then(({ data }) => {
            if (signal.aborted) return;
            if (["PENDING", "PROCESSING"].includes(data?.status ?? "")) setMessage("Đang phân tích Git.");
            else if (!data || data.status === "FAILED" || !Number.isFinite(data.overallScore)) setMessage("Chưa có kết quả đánh giá Git.");
            else setReport(data);
        }).catch(error => {
            if (signal.aborted) return;
            if (isAxiosError(error) && error.response?.status === 404) setMissing(true);
            else setMessage("Chưa tải được báo cáo Git.");
        });
        return () => controller.abort();
    }, [path, attempt]);

    const date = report?.analyzedAt && new Date(report.analyzedAt).toLocaleDateString("vi-VN");
    const caption = report?.recovered ? "Khôi phục theo ngày nộp" : "Đính kèm hồ sơ";
    const notice = missing ? <p className={s.reportNote}>Không có báo cáo Git.</p> : <div className={s.reportNote} role="status">{message || "Đang tải điểm Git…"}
        {message && <button type="button" className={s.secondary} onClick={() => { setMessage(""); setAttempt(attempt + 1); }}>Tải lại</button>}
    </div>;
    if (preview) return <>
        <div className={s.cv}>
            <div className={s.savedScore}>
                <h3><GitBranch size={17} aria-hidden="true" />Điểm Git</h3>
                {report ? <>
                    <span><strong>{score(report.overallScore)}</strong> / 100</span>
                    <small>{caption}{date && " · Chấm ngày " + date}</small>
                </> : notice}
            </div>
            {preview}
        </div>
        {report && <details className={s.repos}>
            <summary>Xem chi tiết báo cáo Git</summary>
            <ReportDetails report={report} />
        </details>}
    </>;

    return <section className={s.report}>
        <div className={s.reportTitle}>
            <GitBranch size={20} aria-hidden="true" /><h3>Báo cáo Git</h3>
            {report && <span aria-label="Điểm tổng"><strong>{score(report.overallScore)}</strong> / 100</span>}
        </div>
        {report ? <>
            <small>{caption}{date && " · Chấm ngày " + date}</small>
            <ReportDetails report={report} />
        </> : notice}
    </section>;
}

function ReportDetails({ report }: { report: Report }) {
    const summary = parseSummary(report.summaryJson);
    const current = summary.scoringVersion === 2;
    const repos = report.evaluatedRepositories ?? [];
    return <>
        {current ? <ReportMetrics report={report} compact /> : <dl className={s.metrics}>
            {metrics.map(([key, label, max]) => <div key={key}>
                <dt>{label}</dt>
                <dd>
                    <meter aria-label={label} value={report[key] ?? 0} max={max} />
                    <span><b>{score(report[key])}</b> / {max}</span>
                </dd>
            </div>)}
        </dl>}
        {current && <GitFeedback summary={summary} />}
        {!!repos.length && <details className={s.repos}>
            <summary>Kho mã đã đánh giá ({repos.length})</summary>
            {repos.map(repo => <div key={repo.fullName}>
                <strong>{repo.fullName}</strong>
                <span>{[repo.primaryLanguage, repo.candidateCommitCount != null && repo.candidateCommitCount + " commit"].filter(Boolean).join(" · ")}</span>
            </div>)}
        </details>}
    </>;
}

function CvViewer({ path, name, close }: { path: string; name: string; close: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [file, setFile] = useState<File>();
    const [fallback, setFallback] = useState("");
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useLayoutEffect(() => {
        const element = dialog.current!;
        element.showModal();
        return () => element.close();
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        async function load() {
            const { data } = await api.get(path, { signal, timeout: 12000 });
            const url = new URL(data.previewUrl);
            if (url.protocol !== "https:") throw new Error();
            // The signed storage URL must never receive the SIRS bearer token.
            try {
                const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
                    credentials: "omit", referrerPolicy: "no-referrer" });
                if (!response.ok) throw new Error();
                const blob = await response.blob();
                if (!(await blob.slice(0, 1024).text()).includes("%PDF-")) throw new Error();
                if (!signal.aborted) setFile(new File([blob], (name || "CV") + ".pdf", { type: "application/pdf" }));
            } catch (e) {
                if (!signal.aborted) setFallback(url.href);
                throw e;
            }
        }
        void load().catch(() => { if (!signal.aborted) setError(true); });
        return () => controller.abort();
    }, [path, name, attempt]);

    return <dialog ref={dialog} className={s.viewer} aria-label="Xem CV ứng tuyển"
        onCancel={event => { event.preventDefault(); close(); }}>
        <header><h2>CV ứng tuyển</h2><button className={s.icon} aria-label="Đóng CV" onClick={close}><X size={20} /></button></header>
        {file ? <CvDocumentPreview file={file} /> : error ? <div className={s.note} role="alert">
            <p>Chưa mở được bản xem trước của CV.</p>
            {fallback && <a className={s.secondary} href={fallback} target="_blank" rel="noopener noreferrer">Mở PDF gốc <ExternalLink size={15} /></a>}
            <button className={s.secondary} onClick={() => { setError(false); setFallback(""); setAttempt(attempt + 1); }}>Thử lại</button>
        </div> : <p role="status" className={s.note}>Đang mở CV…</p>}
    </dialog>;
}

export function Documents({ path, name, compact = false }: { path: string; name: string; compact?: boolean }) {
    const [viewing, setViewing] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const root = "/api/v1/" + path + "/documents/";
    const preview = <button className={s.preview} type="button" onClick={() => setViewing(true)}>
        <Eye size={17} /> Xem CV
    </button>;
    return <div className={s.documents}>
        {compact ? <GitReport key={path} path={root + "git"} preview={preview} /> : <div className={s.cv}>
            <FileText size={22} aria-hidden="true" />
            <strong>CV đã nộp <span>PDF</span></strong>
            {preview}
        </div>}
        {viewing && <CvViewer path={root + "cv"} name={name} close={() => setViewing(false)} />}
        {!compact && (expanded ? <GitReport key={path} path={root + "git"} />
            : <button className={s.secondary} onClick={() => setExpanded(true)}><GitBranch size={17} /> Báo cáo Git</button>)}
    </div>;
}
