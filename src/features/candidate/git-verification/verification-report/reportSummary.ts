import type { ReportSummary } from "../../../../services/gitAnalysisService";

export function parseSummary(json?: string): ReportSummary {
    if (!json) return {};
    try {
        const summary = JSON.parse(json);
        if (!summary || typeof summary !== "object") return {};
        const lines = (items: unknown) => Array.isArray(items)
            ? items.filter((line): line is string => typeof line === "string" && !!line.trim())
            : [];
        return {
            scoringVersion: summary.scoringVersion,
            evaluatedReposCount: typeof summary.evaluatedReposCount === "number" ? summary.evaluatedReposCount : undefined,
            feedbackSource: summary.feedbackSource,
            strengths: lines(summary.strengths),
            weaknesses: lines(summary.weaknesses),
            recommendation: typeof summary.recommendation === "string" ? summary.recommendation : undefined,
        };
    } catch {
        return {};
    }
}
