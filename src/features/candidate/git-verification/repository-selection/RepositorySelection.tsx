import { useMemo } from "react";
import {
    CheckSquare,
    FileText,
    GitFork,
    Search,
    SlidersHorizontal,
    Sparkles,
    Square,
    Star,
} from "lucide-react";
import Badge from "../../../../components/common/badge/Badge";
import { GIT_LANGUAGE_COLORS } from "../../../../constants/gitLanguageColors";
import type { GithubRepository } from "../../../../services/gitAnalysisService";
import styles from "./RepositorySelection.module.css";

interface RepositorySelectionProps {
    repos: GithubRepository[];
    selectedRepoIds: string[];
    searchKeyword: string;
    selectedLanguageFilter: string;
    isSyncing: boolean;
    onSearchChange: (keyword: string) => void;
    onLanguageChange: (language: string) => void;
    onToggleRepo: (repoId: string) => void;
    onAnalyze: () => void;
}

function RepositorySelection({
    repos,
    selectedRepoIds,
    searchKeyword,
    selectedLanguageFilter,
    isSyncing,
    onSearchChange,
    onLanguageChange,
    onToggleRepo,
    onAnalyze,
}: RepositorySelectionProps) {
    const availableLanguages = useMemo(() => {
        const langs = new Set<string>();
        repos.forEach((r) => {
            if (r.primaryLanguage) langs.add(r.primaryLanguage);
        });
        return Array.from(langs);
    }, [repos]);

    // Filtered repositories
    const filteredRepos = useMemo(() => {
        return repos.filter((r) => {
            const matchesKeyword =
                r.repoName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
                (r.description &&
                    r.description.toLowerCase().includes(searchKeyword.toLowerCase()));
            const matchesLang =
                selectedLanguageFilter === "ALL" ||
                r.primaryLanguage === selectedLanguageFilter;
            return matchesKeyword && matchesLang;
        });
    }, [repos, searchKeyword, selectedLanguageFilter]);

    return (
        <div className={styles.repoSelectSection}>
            {/* Toolbar: Search + Language Filter Chips */}
            <div className={styles.toolbarCard}>
                <div className={styles.searchFieldWrap}>
                    <Search size={16} className={styles.searchFieldIcon} />
                    <input
                        type="text"
                        className={styles.searchFieldInput}
                        placeholder="Tìm repository theo tên hoặc từ khóa..."
                        value={searchKeyword}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                    }}
                >
                    <SlidersHorizontal size={15} color="var(--color-text-muted)" />
                    <button
                        type="button"
                        style={{
                            background:
                                selectedLanguageFilter === "ALL"
                                    ? "var(--color-text-primary)"
                                    : "var(--color-surface)",
                            color:
                                selectedLanguageFilter === "ALL"
                                    ? "var(--color-surface)"
                                    : "var(--color-text-muted)",
                            border: "1px solid var(--color-border-light)",
                            borderRadius: 20,
                            padding: "5px 12px",
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: "pointer",
                        }}
                        onClick={() => onLanguageChange("ALL")}
                    >
                        Tất cả ({repos.length})
                    </button>
                    {availableLanguages.map((lang) => (
                        <button
                            key={lang}
                            type="button"
                            style={{
                                background:
                                    selectedLanguageFilter === lang
                                        ? "var(--color-text-primary)"
                                        : "var(--color-surface)",
                                color:
                                    selectedLanguageFilter === lang
                                        ? "var(--color-surface)"
                                        : "var(--color-text-muted)",
                                border: "1px solid var(--color-border-light)",
                                borderRadius: 20,
                                padding: "5px 12px",
                                fontSize: 12.5,
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                            }}
                            onClick={() => onLanguageChange(lang)}
                        >
                            <span
                                style={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: "50%",
                                    backgroundColor:
                                        GIT_LANGUAGE_COLORS[lang] || "var(--color-text-muted)",
                                }}
                            />
                            {lang}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid Repos */}
            {filteredRepos.length === 0 ? (
                <div
                    style={{
                        textAlign: "center",
                        padding: "60px 20px",
                        background: "var(--color-surface)",
                        borderRadius: 16,
                        border: "1px solid var(--color-border-light)",
                    }}
                >
                    <p
                        style={{
                            color: "var(--color-text-muted)",
                            margin: 0,
                            fontSize: 14,
                        }}
                    >
                        Không tìm thấy repository nào khớp với bộ lọc.
                    </p>
                </div>
            ) : (
                <div className={styles.repoGridClean}>
                    {filteredRepos.map((repo) => {
                        const isSel = selectedRepoIds.includes(repo.id);
                        const dotColor =
                            GIT_LANGUAGE_COLORS[repo.primaryLanguage || ""] ||
                            "var(--color-text-muted)";

                        return (
                            <div
                                key={repo.id}
                                className={`${styles.repoCardItem} ${isSel ? styles.repoCardItemSelected : ""}`}
                                onClick={() => onToggleRepo(repo.id)}
                            >
                                <div>
                                    <div className={styles.repoTopRow}>
                                        <span className={styles.repoNameText}>
                                            <FileText
                                                size={16}
                                                color={
                                                    isSel
                                                        ? "var(--color-primary)"
                                                        : "var(--color-text-muted)"
                                                }
                                            />
                                            {repo.repoName}
                                        </span>
                                        {isSel ? (
                                            <CheckSquare
                                                size={20}
                                                color="var(--color-primary)"
                                            />
                                        ) : (
                                            <Square size={20} color="var(--color-border)" />
                                        )}
                                    </div>
                                    <p className={styles.repoDescText}>
                                        {repo.description ||
                                            "Không có mô tả dự án."}
                                    </p>
                                </div>

                                <div className={styles.repoMetaFooter}>
                                    <div className={styles.repoLangDotWrap}>
                                        <span
                                            className={styles.repoColorDot}
                                            style={{
                                                backgroundColor: dotColor,
                                            }}
                                        />
                                        <span>
                                            {repo.primaryLanguage || "Khác"}
                                        </span>
                                        {repo.isFork && (
                                            <Badge variant="warning" size="sm">
                                                Fork
                                            </Badge>
                                        )}
                                    </div>

                                    <div className={styles.repoCounters}>
                                        <span
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 3,
                                            }}
                                        >
                                            <Star size={12} />{" "}
                                            {repo.starsCount || 0}
                                        </span>
                                        <span
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 3,
                                            }}
                                        >
                                            <GitFork size={12} />{" "}
                                            {repo.forksCount || 0}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Floating Bottom Dock */}
            <div className={styles.bottomDockBar}>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                    }}
                >
                    <span
                        style={{
                            background: "var(--color-primary)",
                            color: "white",
                            padding: "4px 10px",
                            borderRadius: 8,
                            fontSize: 13,
                            fontWeight: 700,
                        }}
                    >
                        {selectedRepoIds.length} / 5
                    </span>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>
                            {selectedRepoIds.length === 0
                                ? "Hãy chọn từ 1 đến 5 repository tiêu biểu"
                                : `Đã chọn ${selectedRepoIds.length} repository tiêu biểu`}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                            SIRS có thể gửi số liệu tổng hợp cho OpenAI để nhận xét. Mã nguồn và tên tài khoản được giữ riêng.
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    style={{
                        background:
                            "linear-gradient(90deg, var(--color-primary) 0%, #1D4ED8 100%)",
                        color: "var(--color-surface)",
                        border: "none",
                        borderRadius: "999px",
                        padding: "10px 24px",
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)",
                    }}
                    onClick={onAnalyze}
                    disabled={isSyncing}
                >
                    <Sparkles size={16} />
                    Bắt đầu Phân tích & Chấm điểm
                </button>
            </div>
        </div>
    );
}

export default RepositorySelection;
