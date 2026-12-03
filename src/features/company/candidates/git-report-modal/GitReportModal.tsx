import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { ExternalLink } from "lucide-react";
import { Button, Spinner } from "../../../../components/common";
import { gitAnalysisService, type GitVerificationReport } from "../../../../services/gitAnalysisService";
import type { Application } from "../../../../types/recruitmentTypes";
import { Surface } from "../../recruitment/recruitment-ui/RecruitmentUI";
import styles from "./GitReportModal.module.css";

const metrics = [
    { field: "contributionScore", label: "Mức độ đóng góp", max: 35 },
    { field: "bestPracticeScore", label: "Thực hành kỹ thuật", max: 30 },
    { field: "consistencyScore", label: "Tính nhất quán", max: 20 },
    { field: "complexityScore", label: "Độ phức tạp", max: 15 },
] as const;

type Result =
    | { state: "loading" | "empty" | "error" }
    | { state: "ready"; report: GitVerificationReport };

export default function GitReportModal({ application, onClose }: {
    application: Application;
    onClose: () => void;
}) {
    const { candidateId, name } = application;
    const [result, setResult] = useState<Result>({ state: "loading" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!candidateId) return;
        let active = true;
        gitAnalysisService.getLatestReport(candidateId).then((report) => {
            if (!active) return;
            if (!report) setResult({ state: "empty" });
            else if (report.candidateId !== candidateId) setResult({ state: "error" });
            else setResult({ state: "ready", report });
        }).catch((error) => {
            if (active) {
                setResult({ state: isAxiosError(error) && error.response?.status === 404 ? "empty" : "error" });
            }
        });
        return () => { active = false; };
    }, [candidateId, attempt]);

    const report = result.state === "ready" ? result.report : null;
    return (
        <Surface title="Báo cáo thẩm định Git" onClose={onClose}>
            <strong>{name}</strong>
            {!candidateId || result.state === "empty" ? (
                <p role="status">Chưa có báo cáo Git cho ứng viên này.</p>
            ) : result.state === "loading" ? (
                <Spinner label="Đang tải báo cáo Git…" />
            ) : result.state === "error" ? (
                <div className={styles.feedback}>
                    <p role="alert">Không tải được báo cáo Git của ứng viên.</p>
                    <Button variant="secondary" onClick={() => {
                        setResult({ state: "loading" });
                        setAttempt((value) => value + 1);
                    }}>Thử lại</Button>
                </div>
            ) : report?.status === "COMPLETED" ? (
                <>
                    <section className={styles.summary}>
                        <h3>Điểm Git tổng thể</h3>
                        <strong>{report.overallScore ?? "—"} / 100</strong>
                    </section>
                    <div className={styles.metrics}>
                        {metrics.map(({ field, label, max }) => (
                            <div key={field}>
                                <h3>{label}</h3>
                                <span>{report[field] ?? "—"} / {max}</span>
                                {typeof report[field] === "number" && (
                                    <progress aria-label={label} value={report[field]} max={max} />
                                )}
                            </div>
                        ))}
                    </div>
                    <section className={styles.repositories}>
                        <h3>Kho mã nguồn đã thẩm định</h3>
                        {report.evaluatedRepositories?.length ? (
                            <ul>
                                {report.evaluatedRepositories.map((repo) => (
                                    <li key={repo.id}>
                                        {repo.repoUrl ? (
                                            <a href={repo.repoUrl} target="_blank" rel="noreferrer">
                                                {repo.fullName || repo.repoName} <ExternalLink size={14} />
                                            </a>
                                        ) : <strong>{repo.fullName || repo.repoName}</strong>}
                                        <small>{[
                                            repo.primaryLanguage,
                                            typeof repo.candidateCommitRatio === "number" && `Đóng góp ${Math.round(repo.candidateCommitRatio * 100)}%`,
                                            typeof repo.starsCount === "number" && `${repo.starsCount} sao`,
                                            repo.hasTests && "Có kiểm thử",
                                            repo.hasCiCd && "Có CI/CD",
                                        ].filter(Boolean).join(" · ")}</small>
                                    </li>
                                ))}
                            </ul>
                        ) : <p>Chưa có danh sách kho mã nguồn trong báo cáo này.</p>}
                    </section>
                </>
            ) : <p role="status">{report?.status === "FAILED"
                ? "Lần thẩm định gần nhất chưa thành công."
                : "Báo cáo đang được xử lý."}</p>}
        </Surface>
    );
}
