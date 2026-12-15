import type { GitVerificationReport } from "../../../../services/gitAnalysisService";

// The history endpoint orders by score, analysis time and ID, all descending.
export function reportChoices(reports: GitVerificationReport[], skills: string[] = [], now = Date.now()) {
    const required = new Set(skills.map(skill => skill.trim().toLowerCase()));
    return reports.map(report => {
        const languages = new Set<string>();
        for (const repo of report.evaluatedRepositories ?? []) {
            if (repo.primaryLanguage) languages.add(repo.primaryLanguage);
            try {
                const bytes = JSON.parse(repo.languagesJson || "{}");
                for (const [name, size] of Object.entries(bytes)) {
                    if (typeof size === "number" && size > 0) languages.add(name);
                }
            } catch { /* Older reports may only include the primary language. */ }
        }
        return {
            report,
            languages: [...languages],
            matches: [...languages].filter(language => required.has(language.toLowerCase())),
            stale: Date.parse(report.analyzedAt) < now - 90 * 86400000,
        };
    });
}
