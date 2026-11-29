import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, ListChecks, Sparkles, ShieldCheck, Briefcase } from "lucide-react";
import { Avatar, Pagination } from "../../../components/common";
import { useRecruitment } from "../../../features/recruiter/useRecruitment";
import { displayDate, searchable } from "../../../features/recruiter/model";
import { Empty, Metric, SearchField } from "../../../features/recruiter/RecruitmentUI";
import ApplicationPanel from "../../../features/recruiter/ApplicationPanel";
import s from "../../../features/recruiter/Recruitment.module.css";

export default function CandidatesPage() {
    const { data } = useRecruitment();
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState("");
    const [job, setJob] = useState("");
    const [stage, setStage] = useState("matched");
    const [ascending, setAscending] = useState(false);
    const [page, setPage] = useState(1);

    const applications = data.applications || [];
    const openJobs = data.openJobs || [];
    const selected = applications.find((a) => a.id === params.get("detail"));

    // Calculate metrics
    const matchedList = useMemo(() => {
        return applications.filter((a) => a.isRelevant && (a.matchScore || 0) > 0);
    }, [applications]);

    const highMatchList = useMemo(() => {
        return applications.filter((a) => (a.matchScore || 0) >= 75);
    }, [applications]);

    const verifiedList = useMemo(() => {
        return applications.filter(
            (a): a is typeof a & { gitReport: { state: "available"; score: number } } =>
                a.gitReport.state === "available"
        );
    }, [applications]);

    const avgScore = verifiedList.length
        ? Math.round(verifiedList.reduce((acc, a) => acc + (a.gitReport.score || 0), 0) / verifiedList.length)
        : 0;

    // Filter candidate list
    const filtered = useMemo(() => {
        return applications
            .filter((a) => {
                const matchesJob = !job || a.matchedJobTitle === job || a.job === job;
                const matchesQuery = searchable(
                    [a.name, a.email, a.job, a.matchedJobTitle, ...(a.skills || []), ...(a.matchedSkills || [])].join(" ")
                ).includes(searchable(query));

                let matchesTab = true;
                if (stage === "matched") {
                    matchesTab = a.isRelevant && (a.matchScore || 0) > 0;
                } else if (stage === "high_match") {
                    matchesTab = (a.matchScore || 0) >= 75;
                } else if (stage === "verified") {
                    matchesTab = a.gitReport.state === "available";
                } else if (stage === "all") {
                    matchesTab = true;
                }

                return matchesJob && matchesQuery && matchesTab;
            })
            .sort((a, b) => {
                if (ascending) {
                    return a.submitted.localeCompare(b.submitted);
                }
                // Sort by match score desc, then git score desc
                const scoreDiff = (b.matchScore || 0) - (a.matchScore || 0);
                if (scoreDiff !== 0) return scoreDiff;
                const gitA = a.gitReport.state === "available" ? a.gitReport.score : 0;
                const gitB = b.gitReport.state === "available" ? b.gitReport.score : 0;
                return gitB - gitA;
            });
    }, [applications, job, query, stage, ascending]);

    const pages = Math.ceil(filtered.length / 5);
    const current = Math.min(page, Math.max(1, pages));
    const first = (current - 1) * 5;

    function reset() {
        setQuery("");
        setJob("");
        setStage("matched");
        setPage(1);
    }

    // Candidate count per job
    function getJobMatchCount(jobTitle: string): number {
        return applications.filter(
            (a) => (a.matchedJobTitle === jobTitle || a.job === jobTitle) && (a.matchScore || 0) > 0
        ).length;
    }

    return (
        <>
            <div className={s.heading}>
                <div>
                    <h1>Mạng lưới nhân tài phù hợp (Talent Matching)</h1>
                    <p>
                        Hệ thống tự động đối soát kỹ năng lập trình viên (xác thực qua GitHub) với các vị trí tuyển dụng đang mở của công ty.
                    </p>
                </div>
            </div>

            <section className={s.metrics}>
                <Metric
                    label="Phù hợp vị trí đang tuyển"
                    value={matchedList.length}
                    hint="Khớp kỹ năng với tin tuyển dụng"
                    icon={Sparkles}
                />
                <Metric
                    label="Tỷ lệ khớp cao (>= 75%)"
                    value={highMatchList.length}
                    hint="Đáp ứng sâu tiêu chuẩn kỹ thuật"
                    icon={CheckCircle2}
                />
                <Metric
                    label="Đã thẩm định Git"
                    value={verifiedList.length}
                    hint="Có báo cáo phân tích mã nguồn"
                    icon={ShieldCheck}
                />
                <Metric
                    label="Điểm Git trung bình"
                    value={avgScore ? `${avgScore} / 100` : "Chưa có"}
                    hint="Chỉ số chất lượng lập trình"
                    icon={ListChecks}
                />
            </section>

            <section className={s.card}>
                <div className={s.toolbar}>
                    <SearchField
                        label="Tìm theo tên, GitHub hoặc kỹ năng..."
                        value={query}
                        onChange={(v) => {
                            setQuery(v);
                            setPage(1);
                        }}
                    />
                    <select
                        aria-label="Vị trí tuyển dụng của công ty"
                        value={job}
                        onChange={(e) => {
                            setJob(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Tất cả vị trí đang tuyển ({openJobs.length} vị trí)</option>
                        {openJobs.map((j) => {
                            const count = getJobMatchCount(j);
                            return (
                                <option key={j} value={j}>
                                    {j} ({count} ứng viên phù hợp)
                                </option>
                            );
                        })}
                    </select>
                    <button className={s.textButton} onClick={reset}>
                        Xóa bộ lọc
                    </button>
                </div>

                <div className={s.tabs}>
                    {[
                        { label: `Nhân tài phù hợp (${matchedList.length})`, value: "matched" },
                        { label: `Khớp cao >= 75% (${highMatchList.length})`, value: "high_match" },
                        { label: `Đã thẩm định Git (${verifiedList.length})`, value: "verified" },
                        { label: `Tất cả hồ sơ (${applications.length})`, value: "all" },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            aria-pressed={stage === tab.value}
                            onClick={() => {
                                setStage(tab.value);
                                setPage(1);
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </section>

            <section className={s.card}>
                <header className={s.cardHead}>
                    <div>
                        <h2>Danh sách nhân tài được đối soát</h2>
                        <small>{filtered.length} hồ sơ hiển thị</small>
                    </div>
                    <select
                        aria-label="Sắp xếp"
                        value={ascending ? "asc" : "desc"}
                        onChange={(e) => {
                            setAscending(e.target.value === "asc");
                            setPage(1);
                        }}
                    >
                        <option value="desc">Độ phù hợp cao nhất</option>
                        <option value="asc">Mới nhất theo ngày</option>
                    </select>
                </header>

                {filtered.length ? (
                    <>
                        <div className={s.tableScroll}>
                            <table>
                                <thead>
                                    <tr>
                                        {[
                                            "Nhân tài IT",
                                            "Vị trí tuyển dụng phù hợp",
                                            "Độ phù hợp kỹ năng",
                                            "Điểm Git thẩm định",
                                            "Trạng thái Git",
                                            "Cập nhật",
                                            "Thao tác",
                                        ].map((h) => (
                                            <th key={h}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.slice(first, first + 5).map((a) => (
                                        <tr key={a.id}>
                                            <td>
                                                <div className={s.identity}>
                                                    <Avatar name={a.name} />
                                                    <div>
                                                        <strong>{a.name}</strong>
                                                        <small>{a.email}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                                    <strong style={{ fontSize: "13px", color: a.isRelevant ? "#1e293b" : "#94a3b8" }}>
                                                        {a.matchedJobTitle || a.job}
                                                    </strong>
                                                    {a.isRelevant && (
                                                        <span style={{ fontSize: "11px", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                                            <Briefcase size={12} color="#0284c7" /> Tin tuyển dụng đang mở
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <div>
                                                    {a.matchScore > 0 ? (
                                                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                                                            <span
                                                                style={{
                                                                    fontSize: "11px",
                                                                    fontWeight: 700,
                                                                    padding: "2px 7px",
                                                                    borderRadius: "999px",
                                                                    background: a.matchScore >= 80 ? "#dcfce7" : "#e0f2fe",
                                                                    color: a.matchScore >= 80 ? "#15803d" : "#0369a1",
                                                                    border: `1px solid ${a.matchScore >= 80 ? "#bbf7d0" : "#bae6fd"}`,
                                                                }}
                                                            >
                                                                Khớp {a.matchScore}%
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                                                            Chưa có vị trí phù hợp
                                                        </span>
                                                    )}
                                                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                                                        {(a.matchedSkills && a.matchedSkills.length > 0
                                                            ? a.matchedSkills
                                                            : a.skills.slice(0, 3)
                                                        ).map((sk) => (
                                                            <span
                                                                key={sk}
                                                                style={{
                                                                    fontSize: "11px",
                                                                    background: a.matchedSkills?.includes(sk) ? "#ecfdf5" : "#f1f5f9",
                                                                    color: a.matchedSkills?.includes(sk) ? "#065f46" : "#475569",
                                                                    border: a.matchedSkills?.includes(sk) ? "1px solid #a7f3d0" : "1px solid #e2e8f0",
                                                                    padding: "1px 6px",
                                                                    borderRadius: "4px",
                                                                }}
                                                            >
                                                                {a.matchedSkills?.includes(sk) ? `✓ ${sk}` : sk}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {a.gitReport.state === "available" ? (
                                                    <span
                                                        style={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "5px",
                                                            padding: "4px 9px",
                                                            borderRadius: "999px",
                                                            background: "#f0fdf4",
                                                            color: "#166534",
                                                            fontSize: "12px",
                                                            fontWeight: 700,
                                                            border: "1px solid #bbf7d0",
                                                        }}
                                                    >
                                                        <ShieldCheck size={14} color="#16a34a" />
                                                        {a.gitReport.score} / 100
                                                    </span>
                                                ) : (
                                                    <span style={{ color: "var(--muted)", fontSize: "12px" }}>
                                                        Chưa thẩm định
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                {a.gitReport.state === "available" ? (
                                                    <span style={{ color: "#16a34a", fontSize: "12px", fontWeight: 600 }}>
                                                        ● Đã xác thực
                                                    </span>
                                                ) : (
                                                    <span style={{ color: "var(--muted)", fontSize: "12px" }}>
                                                        ○ Đang phân tích
                                                    </span>
                                                )}
                                            </td>
                                            <td>{displayDate(a.submitted)}</td>
                                            <td>
                                                <button
                                                    className={s.textButton}
                                                    onClick={() => setParams({ detail: a.id })}
                                                >
                                                    Xem đối soát <ArrowRight size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <footer className={s.cardFoot}>
                            <small>
                                Hiển thị {first + 1}–{Math.min(first + 5, filtered.length)} trên {filtered.length} nhân tài
                            </small>
                            <Pagination currentPage={current} totalPages={pages} onPageChange={setPage} />
                        </footer>
                    </>
                ) : (
                    <Empty
                        title={
                            applications.length
                                ? "Không tìm thấy nhân tài phù hợp với tiêu chí lọc"
                                : "Chưa có nhân tài trên mạng lưới"
                        }
                        filtered={!!applications.length}
                        onReset={reset}
                    />
                )}
            </section>

            {selected && (
                <ApplicationPanel
                    key={selected.id}
                    item={selected}
                    onClose={() => setParams({}, { replace: true })}
                />
            )}
        </>
    );
}
