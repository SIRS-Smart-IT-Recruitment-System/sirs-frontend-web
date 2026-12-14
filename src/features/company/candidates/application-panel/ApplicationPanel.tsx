import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, CalendarPlus, CheckCircle2, Code2, FileText, ShieldCheck, Sparkles } from "lucide-react";
import { Avatar, Badge, Button } from "../../../../components/common";
import { ROUTES } from "../../../../routers/routePaths";
import { applicationStage, displayDate } from "../../recruitment/recruitment-data/recruitmentUtils";
import type { Application } from "../../../../types/recruitmentTypes";
import { useRecruitment } from "../../recruitment/recruitment-data/useRecruitment";
import { Status, Surface } from "../../recruitment/recruitment-ui/RecruitmentUI";
import GitReportModal from "../git-report-modal/GitReportModal";
import s from "../../recruitment/recruitment-ui/RecruitmentUI.module.css";

export default function ApplicationPanel({ item, onClose }: { item: Application; onClose: () => void }) {
    const { data, pipeline } = useRecruitment();
    const [showGitModal, setShowGitModal] = useState(false);
    const stage = applicationStage(item, data);
    const meeting = data.interviews.find((m) => m.applicationId === item.id && m.status !== "Đã hủy");

    return (
        <Surface
            drawer
            title="Chi tiết đối soát nhân tài IT"
            onClose={onClose}
            footer={pipeline.enabled &&
                <div style={{ display: "flex", gap: "10px", width: "100%", justifyContent: "flex-end", flexWrap: "wrap" }}>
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
                    <p style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--color-info)", fontWeight: 600 }}>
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
                        background: "var(--color-success-bg)",
                        border: "1px solid var(--color-success-border)",
                        borderRadius: "10px",
                        padding: "16px",
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                        <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px", color: "var(--color-success)" }}>
                            <Sparkles size={18} color="var(--color-success)" /> Đánh giá độ phù hợp tuyển dụng
                        </h3>
                        <span
                            style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                color: item.matchScore >= 80 ? "var(--color-success)" : "var(--color-info)",
                                background: item.matchScore >= 80 ? "var(--color-success-bg)" : "var(--color-info-bg)",
                                padding: "3px 10px",
                                borderRadius: "999px",
                                border: `1px solid ${item.matchScore >= 80 ? "var(--color-success-border)" : "var(--color-border-light)"}`,
                            }}
                        >
                            Khớp {item.matchScore}% yêu cầu
                        </span>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                        <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>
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
                        <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--color-success)", marginBottom: "6px" }}>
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
                                            background: "var(--color-success-bg)",
                                            color: "var(--color-success)",
                                            padding: "2px 8px",
                                            borderRadius: "6px",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "4px",
                                            border: "1px solid var(--color-success-border)",
                                        }}
                                    >
                                        <CheckCircle2 size={13} color="var(--color-success)" /> {sk}
                                    </span>
                                ))
                            ) : (
                                <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Chưa xác định</span>
                            )}
                        </div>
                    </div>

                    <p style={{ margin: "10px 0 0 0", fontSize: "12px", lineHeight: "1.5", color: "var(--color-text-primary)", background: "var(--color-surface)", padding: "8px 12px", borderRadius: "6px" }}>
                        {item.matchScore >= 80
                            ? `Năng lực mã nguồn của ứng viên đáp ứng xuất sắc các tiêu chuẩn kỹ thuật cho vị trí ${item.matchedJobTitle}. Khuyến nghị nhà tuyển dụng kết nối và mời ứng tuyển.`
                            : `Ứng viên có kỹ năng nền tảng vững vàng về ${item.matchedSkills.join(", ")}, có khả năng thích ứng tốt với vị trí ${item.matchedJobTitle}.`}
                    </p>

                    <small>Chức năng gửi lời mời ứng tuyển chưa được kết nối.</small>
                </section>
            ) : (
                <section className={s.inset} style={{ background: "var(--color-surface-inset)", border: "1px dashed var(--color-border)" }}>
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-muted)" }}>
                        Ứng viên này chưa có kỹ năng trùng khớp với các vị trí tuyển dụng đang mở hiện tại của công ty.
                    </p>
                </section>
            )}

            <dl className={s.details}>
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
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-success)", background: "var(--color-success-bg)", padding: "2px 8px", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <ShieldCheck size={12} /> Đã thẩm định
                        </span>
                    )}
                </div>
                {item.gitReport.state === "available" ? (
                    <>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "8px" }}>
                            <b className={s.score}>{item.gitReport.score}</b>
                            <span style={{ color: "var(--color-text-muted)", fontSize: "14px", fontWeight: 600 }}>/ 100 điểm</span>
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
                            : "Chưa có điểm thẩm định Git cho hồ sơ này."}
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
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-muted)" }}>Chưa có thông tin bổ sung.</p>
                )}
            </section>

            {showGitModal && (
                <GitReportModal
                    onClose={() => setShowGitModal(false)}
                    application={item}
                />
            )}
        </Surface>
    );
}
