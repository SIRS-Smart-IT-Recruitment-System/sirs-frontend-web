import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Inbox, ListChecks, UserRoundPlus, ShieldCheck } from "lucide-react";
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
    const [stage, setStage] = useState("");
    const [ascending, setAscending] = useState(false);
    const [page, setPage] = useState(1);
    const applications = data.applications;
    const selected = applications.find((a) => a.id === params.get("detail"));
    const filtered = applications
        .filter((a) => {
            const matchesJob = !job || a.job === job;
            const matchesQuery = searchable([a.name, a.email, a.job, ...a.skills].join(" ")).includes(searchable(query));
            let matchesTab = true;
            if (stage === "verified") {
                matchesTab = a.gitReport.state === "available";
            } else if (stage === "top") {
                matchesTab = a.gitReport.state === "available" && a.gitReport.score >= 80;
            }
            return matchesJob && matchesQuery && matchesTab;
        })
        .sort((a, b) =>
            ascending ? a.submitted.localeCompare(b.submitted) : b.submitted.localeCompare(a.submitted)
        );
    const pages = Math.ceil(filtered.length / 5);
    const current = Math.min(page, Math.max(1, pages));
    const first = (current - 1) * 5;
    function reset() {
        setQuery("");
        setJob("");
        setStage("");
        setPage(1);
    }

    const verifiedList = applications.filter(
        (a): a is typeof a & { gitReport: { state: "available"; score: number } } =>
            a.gitReport.state === "available"
    );
    const avgScore = verifiedList.length
        ? Math.round(verifiedList.reduce((acc, a) => acc + (a.gitReport.score || 0), 0) / verifiedList.length)
        : 0;

    return (
        <>
            <div className={s.heading}>
                <div>
                    <h1>Mạng lưới nhân tài Git (Talent Pool)</h1>
                    <p>Khám phá, tiếp cận và sàng lọc lập trình viên đã được xác thực năng lực qua SIRS Git Engine.</p>
                </div>
            </div>
            <section className={s.metrics}>
                <Metric
                    label="Nhân tài trên sàn"
                    value={applications.length}
                    hint="Lập trình viên đã kết nối"
                    icon={Inbox}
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
                <Metric
                    label="Nhân tài xuất sắc"
                    value={verifiedList.filter((a) => a.gitReport.score >= 80).length}
                    hint="Điểm thẩm định >= 80"
                    icon={UserRoundPlus}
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
                        aria-label="Chuyên môn"
                        value={job}
                        onChange={(e) => {
                            setJob(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Tất cả chuyên môn</option>
                        {[...new Set(applications.map((a) => a.job))].filter(Boolean).sort().map((j) => (
                            <option key={j} value={j}>{j}</option>
                        ))}
                    </select>
                    <button className={s.textButton} onClick={reset}>
                        Xóa bộ lọc
                    </button>
                </div>
                <div className={s.tabs}>
                    {[
                        { label: `Tất cả nhân tài (${applications.length})`, value: "" },
                        { label: `Đã thẩm định Git (${verifiedList.length})`, value: "verified" },
                        { label: `Điểm xuất sắc >= 80 (${verifiedList.filter((a) => a.gitReport.score >= 80).length})`, value: "top" },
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
                        <h2>Danh sách nhân tài</h2>
                        <small>{filtered.length} hồ sơ</small>
                    </div>
                    <select
                        aria-label="Sắp xếp ngày"
                        value={ascending ? "asc" : "desc"}
                        onChange={(e) => {
                            setAscending(e.target.value === "asc");
                            setPage(1);
                        }}
                    >
                        <option value="desc">Mới nhất</option>
                        <option value="asc">Cũ nhất</option>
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
                                            "Chuyên môn / Kỹ năng",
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
                                                <div>
                                                    <strong style={{ display: "block", fontSize: "13px" }}>{a.job}</strong>
                                                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginTop: "4px" }}>
                                                        {a.skills.slice(0, 3).map((sk) => (
                                                            <span key={sk} style={{ fontSize: "11px", background: "#f1f5f9", padding: "1px 6px", borderRadius: "4px", color: "#475569" }}>
                                                                {sk}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {a.gitReport.state === "available" ? (
                                                    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 9px", borderRadius: "999px", background: "#f0fdf4", color: "#166534", fontSize: "12px", fontWeight: 700, border: "1px solid #bbf7d0" }}>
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
                                                    <span style={{ color: "#16a34a", fontSize: "12px", fontWeight: 600 }}>● Đã xác thực</span>
                                                ) : (
                                                    <span style={{ color: "var(--muted)", fontSize: "12px" }}>○ Đang phân tích</span>
                                                )}
                                            </td>
                                            <td>{displayDate(a.submitted)}</td>
                                            <td>
                                                <button
                                                    className={s.textButton}
                                                    onClick={() => setParams({ detail: a.id })}
                                                >
                                                    Xem báo cáo <ArrowRight size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <footer className={s.cardFoot}>
                            <small>
                                Hiển thị {first + 1}–{Math.min(first + 5, filtered.length)} trên{" "}
                                {filtered.length} nhân tài
                            </small>
                            <Pagination currentPage={current} totalPages={pages} onPageChange={setPage} />
                        </footer>
                    </>
                ) : (
                    <Empty
                        title={
                            applications.length ? "Không tìm thấy nhân tài phù hợp" : "Chưa có nhân tài trên mạng lưới"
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
