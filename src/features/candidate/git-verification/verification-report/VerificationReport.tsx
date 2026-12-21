import { ArrowLeft, Printer, Unlink } from "lucide-react";
import Button from "../../../../components/common/button/Button";
import type { GitVerificationReport } from "../../../../services/gitAnalysisService";
import PrintableGitReport from "./PrintableGitReport";
import ReportInsights from "./report-insights/ReportInsights";
import type { ReportSummary } from "./report-insights/ReportInsights";
import ReportMetrics from "./report-metrics/ReportMetrics";
import ReportRepositories from "./report-repositories/ReportRepositories";
import ReportScorecard from "./report-scorecard/ReportScorecard";
import styles from "./VerificationReport.module.css";

interface VerificationReportProps {
    report: GitVerificationReport;
    candidateName?: string;
    githubUsername?: string;
    isSyncing: boolean;
    onBack: () => void;
    onDisconnect: () => void;
}

function parseSummary(json: string): ReportSummary {
    try {
        return JSON.parse(json) ?? {};
    } catch {
        return {};
    }
}

function focusReport(element: HTMLElement | null) {
    element?.focus();
}

function VerificationReport({
    report,
    candidateName,
    githubUsername,
    isSyncing,
    onBack,
    onDisconnect,
}: VerificationReportProps) {
    const summary = parseSummary(report.summaryJson);
    const isLegacyReport = summary.scoringVersion !== 2;
    const evaluatedRepoCount =
        summary.evaluatedReposCount ?? report.evaluatedRepositories?.length ?? 0;

    return (
        <section
            className={styles.reportDashboard}
            data-git-report
            aria-label="Kết quả chấm điểm Git"
            tabIndex={-1}
            ref={focusReport}
        >
            <PrintableGitReport
                report={report}
                summary={summary}
                candidateName={candidateName}
                githubUsername={githubUsername}
            />
            <div className={styles.toolbar}>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 10,
                    }}
                >
                    <Button
                        variant="outline"
                        onClick={onBack}
                    >
                        <ArrowLeft size={16} style={{ marginRight: 6 }} />
                        Đổi Repositories & Chấm lại
                    </Button>
                    <Button
                        variant="danger"
                        onClick={onDisconnect}
                        disabled={isSyncing}
                    >
                        <Unlink size={15} style={{ marginRight: 6 }} />
                        Huỷ kết nối Git
                    </Button>
                </div>

                <div className={styles.printActions}>
                    <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        Cập nhật lúc:{" "}
                        {new Date(report.analyzedAt).toLocaleString("vi-VN")}
                    </span>
                    <Button variant="outline" onClick={() => window.print()}>
                        <Printer size={15} style={{ marginRight: 6 }} />
                        In / Lưu PDF
                    </Button>
                </div>
            </div>

            <ReportScorecard
                report={report}
                isLegacyReport={isLegacyReport}
                evaluatedRepoCount={evaluatedRepoCount}
            />
            {isLegacyReport ? (
                <p>
                    Hãy phân tích lại để cập nhật điểm từng tiêu chí và lưu chi tiết các
                    repository được chấm.
                </p>
            ) : (
                <>
                    <ReportMetrics report={report} />
                    <ReportInsights summary={summary} repos={report.evaluatedRepositories ?? []} />
                    <ReportRepositories
                        report={report}
                        evaluatedRepoCount={evaluatedRepoCount}
                    />
                </>
            )}
        </section>
    );
}

export default VerificationReport;
