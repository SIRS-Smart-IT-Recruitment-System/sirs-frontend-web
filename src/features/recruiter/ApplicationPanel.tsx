import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Code2, FileText, ShieldCheck } from "lucide-react";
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
    const stage = applicationStage(item, data);
    const meeting = data.interviews.find((m) => m.applicationId === item.id && m.status !== "Đã hủy");

    return (
        <Surface
            drawer
            title="Hồ sơ nhân tài IT"
            onClose={onClose}
            footer={
                <div style={{ display: "flex", gap: "10px", width: "100%", justifyContent: "flex-end" }}>
                    <Button variant="secondary" onClick={() => setShowGitModal(true)}>
                        <ShieldCheck size={16} /> Xem báo cáo Git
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
                        {meeting ? "Xem lịch hẹn" : "Mời phỏng vấn / Trao đổi"}
                    </Link>
                </div>
            }
        >
            <div className={s.identity}>
                <Avatar name={item.name} size="lg" />
                <div>
                    <h2>{item.name}</h2>
                    <p>{item.job}</p>
                </div>
            </div>
            <Status value={stage} />
            <dl className={s.details}>
                <dt>Email</dt>
                <dd>{item.email}</dd>
                <dt>Địa điểm</dt>
                <dd>{item.city}</dd>
                <dt>Ngày xác thực</dt>
                <dd>{displayDate(item.submitted)}</dd>
            </dl>
            <section className={s.inset}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                        <Code2 size={18} /> Báo cáo năng lực Git
                    </h3>
                    {item.gitReport.state === "available" && (
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "#16a34a", background: "#dcfce7", padding: "2px 8px", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <ShieldCheck size={12} /> Đã xác thực
                        </span>
                    )}
                </div>
                {item.gitReport.state === "available" ? (
                    <>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                            <b className={s.score}>{item.gitReport.score}</b>
                            <span style={{ color: "var(--muted)", fontSize: "14px", fontWeight: 600 }}>/ 100 điểm</span>
                        </div>
                        <progress max={100} value={item.gitReport.score} aria-label="Điểm Git thẩm định" />
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setShowGitModal(true)}
                            style={{ marginTop: "6px", width: "100%", justifyContent: "center", display: "flex", alignItems: "center", gap: "8px" }}
                        >
                            <ShieldCheck size={16} /> Xem chi tiết báo cáo Git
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
                <h3>Kỹ năng</h3>
                <div className={s.tags}>
                    {item.skills.map((skill) => (
                        <Badge key={skill}>{skill}</Badge>
                    ))}
                </div>
            </section>
            <section className={s.inset}>
                <h3>
                    <FileText size={18} /> Hồ sơ đính kèm
                </h3>
                {item.cvSummary ? (
                    <>
                        <details>
                            <summary>Xem nội dung CV mẫu</summary>
                            <p>{item.cvSummary}</p>
                        </details>
                        <a
                            className={s.textButton}
                            download={"CV-mau-" + item.id + ".txt"}
                            href={
                                "data:text/plain;charset=utf-8," +
                                encodeURIComponent("CV mẫu · " + item.email + "\n\n" + item.cvSummary)
                            }
                        >
                            Tải CV mẫu (.txt)
                        </a>
                    </>
                ) : (
                    <p>Chưa có CV đính kèm.</p>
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
