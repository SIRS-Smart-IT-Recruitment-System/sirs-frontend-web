import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, CalendarPlus, CheckCircle2, Code2, FileText, Send, ShieldCheck, Sparkles } from "lucide-react";
import { Avatar, Badge, Button } from "../../components/common";
import { ROUTES } from "../../routers/routePaths";
import { applicationStage, displayDate } from "./model";
import type { Application } from "./model";
import { useRecruitment } from "./useRecruitment";
import { Status, Surface } from "./RecruitmentUI";
import GitReportModal from "./GitReportModal";
import s from "./Recruitment.module.css";

export default function ApplicationPanel({ item, onClose }: { item: Application; onClose: () => void }) {
    const { data } = useRecruitment();
    const [showGitModal, setShowGitModal] = useState(false);
    const [invited, setInvited] = useState(false);
    const stage = applicationStage(item, data);
    const meeting = data.interviews.find((m) => m.applicationId === item.id && m.status !== "Đã hủy");

    const handleSendInvitation = () => {
        setInvited(true);
        setTimeout(() => setInvited(false), 4000);
    };

    return (
        <Surface
            drawer
            title="Chi tiết đối soát nhân tài IT"
            onClose={onClose}
            footer={
                <div style={{ display: "flex", gap: "10px", width: "100%", justifyContent: "flex-end", flexWrap: "wrap" }}>
                    <Button variant="secondary" onClick={() => setShowGitModal(true)}>
                        <ShieldCheck size={16} /> Báo cáo Git chi tiết
                    </Button>
                    <Link
                        className={s.primaryLink}
                        to={
                            ROUTES.RECRUITER.INTERVIEWS +
                            (meeting
                                ? "?detail=" + encodeURIComponent(meeting.id)
                                : "?schedule=" + encodeURIComponent(item.id))
                        }
                    >
                        <CalendarPlus size={16} />
                        {meeting ? "Xem lịch hẹn" : "Lên lịch phỏng vấn"}
                    </Link>
                </div>
            }
        >
            <div className={s.identity}>
                <Avatar name={item.name} size="lg" />
                <div>
                    <h2>{item.name}</h2>
                    <p style={{ display: "flex", alignItems: "center", gap: "6px", color: "#0284c7", fontWeight: 600 }}>
                        <Briefcase size={15} /> {item.matchedJobTitle || item.job}
                    </p>
                </div>
            </div>
            <Status value={stage} />

            {/* Matching Section */}
            {item.isRelevant && item.matchScore > 0 ? (
                <section
                    className={s.inset}
                    style={{
                        background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)",
                        border: "1px solid #a7f3d0",
                        borderRadius: "10px",
                        padding: "16px",
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                        <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px", color: "#065f46" }}>
                            <Sparkles size={18} color="#059669" /> Đánh giá độ phù hợp tuyển dụng
                        </h3>
                        <span
                            style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                color: item.matchScore >= 80 ? "#15803d" : "#0369a1",
                                background: item.matchScore >= 80 ? "#dcfce7" : "#e0f2fe",
                                padding: "3px 10px",
                                borderRadius: "999px",
                                border: `1px solid ${item.matchScore >= 80 ? "#86efac" : "#7dd3fc"}`,
                            }}
                        >
                            Khớp {item.matchScore}% yêu cầu
                        </span>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                        <div style={{ fontSize: "13px", color: "#334155", marginBottom: "4px" }}>
                            Vị trí đối soát: <strong>{item.matchedJobTitle}</strong>
                        </div>
                        <progress
                            max={100}
                            value={item.matchScore}
                            style={{ width: "100%", height: "8px" }}
                            aria-label="Độ phù hợp kỹ năng"
                        />
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                        <div style={{ fontSize: "12px", fontWeight: 600, color: "#166534", marginBottom: "6px" }}>
                            Kỹ năng yêu cầu đã xác thực qua Git:
                        </div>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            {item.matchedSkills && item.matchedSkills.length > 0 ? (
                                item.matchedSkills.map((sk) => (
                                    <span
                                        key={sk}
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: 600,
                                            background: "#dcfce7",
                                            color: "#14532d",
                                            padding: "2px 8px",
                                            borderRadius: "6px",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "4px",
                                            border: "1px solid #bbf7d0",
                                        }}
                                    >
                                        <CheckCircle2 size={13} color="#16a34a" /> {sk}
                                    </span>
                                ))
                            ) : (
                                <span style={{ fontSize: "12px", color: "#64748b" }}>Chưa xác định</span>
                            )}
                        </div>
                    </div>

                    <p style={{ margin: "10px 0 0 0", fontSize: "12px", lineHeight: "1.5", color: "#1e3a5f", background: "rgba(255,255,255,0.7)", padding: "8px 12px", borderRadius: "6px" }}>
                        {item.matchScore >= 80
                            ? `Năng lực mã nguồn của ứng viên đáp ứng xuất sắc các tiêu chuẩn kỹ thuật cho vị trí ${item.matchedJobTitle}. Khuyến nghị nhà tuyển dụng kết nối và mời ứng tuyển.`
                            : `Ứng viên có kỹ năng nền tảng vững vàng về ${item.matchedSkills.join(", ")}, có khả năng thích ứng tốt với vị trí ${item.matchedJobTitle}.`}
                    </p>

                    <div style={{ marginTop: "12px" }}>
                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleSendInvitation}
                            disabled={invited}
                            style={{ width: "100%", justifyContent: "center", display: "flex", alignItems: "center", gap: "8px" }}
                        >
                            {invited ? (
                                <>
                                    <CheckCircle2 size={16} /> Đã gửi lời mời ứng tuyển thành công!
                                </>
                            ) : (
                                <>
                                    <Send size={16} /> Gửi lời mời ứng tuyển vào vị trí này
                                </>
                            )}
                        </Button>
                    </div>
                </section>
            ) : (
                <section className={s.inset} style={{ background: "#f8fafc", border: "1px dashed #cbd5e1" }}>
                    <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                        Ứng viên này chưa có kỹ năng trùng khớp với các vị trí tuyển dụng đang mở hiện tại của công ty.
                    </p>
                </section>
            )}

            <dl className={s.details}>
                <dt>Email</dt>
                <dd>{item.email}</dd>
                <dt>Địa điểm</dt>
                <dd>{item.city}</dd>
                <dt>Ngày xác thực Git</dt>
                <dd>{displayDate(item.submitted)}</dd>
            </dl>

            {/* Git Analysis Section */}
            <section className={s.inset}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                        <Code2 size={18} /> Báo cáo năng lực Git (SIRS Engine)
                    </h3>
                    {item.gitReport.state === "available" && (
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "2px 8px", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <ShieldCheck size={12} /> Đã thẩm định
                        </span>
                    )}
                </div>
                {item.gitReport.state === "available" ? (
                    <>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "8px" }}>
                            <b className={s.score}>{item.gitReport.score}</b>
                            <span style={{ color: "var(--muted)", fontSize: "14px", fontWeight: 600 }}>/ 100 điểm</span>
                        </div>
                        <progress max={100} value={item.gitReport.score} aria-label="Điểm Git thẩm định" />
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setShowGitModal(true)}
                            style={{ marginTop: "8px", width: "100%", justifyContent: "center", display: "flex", alignItems: "center", gap: "8px" }}
                        >
                            <ShieldCheck size={16} /> Xem chi tiết 4 trụ cột đánh giá
                        </Button>
                    </>
                ) : (
                    <p>
                        {item.gitReport.state === "processing"
                            ? "Báo cáo đang chờ kết quả phân tích từ GitHub."
                            : "Ứng viên chưa liên kết tài khoản GitHub."}
                    </p>
                )}
            </section>

            <section>
                <h3>Toàn bộ kỹ năng ghi nhận</h3>
                <div className={s.tags}>
                    {item.skills.map((skill) => (
                        <Badge key={skill}>{skill}</Badge>
                    ))}
                </div>
            </section>

            <section className={s.inset}>
                <h3>
                    <FileText size={18} /> Thông tin liên kết GitHub
                </h3>
                {item.cvSummary ? (
                    <p style={{ margin: 0, fontSize: "13px" }}>{item.cvSummary}</p>
                ) : (
                    <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>Chưa có thông tin bổ sung.</p>
                )}
            </section>

            {showGitModal && (
                <GitReportModal
                    isOpen={showGitModal}
                    onClose={() => setShowGitModal(false)}
                    application={item}
                />
            )}
        </Surface>
    );
}
