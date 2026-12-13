import { BookOpen, Check, Sparkles } from "lucide-react";

export interface ReportSummary {
    scoringVersion?: number;
    evaluatedReposCount?: number;
    strengths?: string[];
    weaknesses?: string[];
    recommendation?: string;
}

function ReportInsights({ summary }: { summary: ReportSummary }) {
    return (
        <div
            style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border-light)",
                borderRadius: 16,
                padding: 24,
            }}
        >
            <h4
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 16,
                    fontWeight: 700,
                    margin: "0 0 16px 0",
                    color: "var(--color-text-primary)",
                }}
            >
                <Sparkles size={18} color="var(--color-primary)" />
                Đánh giá & Gợi ý từ Hệ thống
            </h4>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                    marginBottom: 16,
                }}
            >
                <div
                    style={{
                        background: "var(--color-surface-inset)",
                        border: "1px solid var(--color-border-light)",
                        borderRadius: 12,
                        padding: 16,
                    }}
                >
                    <strong
                        style={{
                            fontSize: 13,
                            color: "var(--color-success)",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            marginBottom: 8,
                        }}
                    >
                        <Check size={15} /> Thế mạnh nổi bật:
                    </strong>
                    {summary.strengths?.length ? (
                        summary.strengths.map(
                            (s: string, idx: number) => (
                                <div
                                    key={idx}
                                    style={{
                                        fontSize: 13,
                                        color: "var(--color-success)",
                                        background: "var(--color-success-bg)",
                                        padding: "6px 10px",
                                        borderRadius: 6,
                                        marginBottom: 6,
                                    }}
                                >
                                    • {s}
                                </div>
                            )
                        )
                    ) : (
                        <span
                            style={{ fontSize: 12, color: "var(--color-text-muted)" }}
                        >
                            Chưa có ghi nhận đặc biệt.
                        </span>
                    )}
                </div>

                <div
                    style={{
                        background: "var(--color-surface-inset)",
                        border: "1px solid var(--color-border-light)",
                        borderRadius: 12,
                        padding: 16,
                    }}
                >
                    <strong
                        style={{
                            fontSize: 13,
                            color: "var(--color-warning)",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            marginBottom: 8,
                        }}
                    >
                        <BookOpen size={15} /> Khuyến nghị cải thiện:
                    </strong>
                    {summary.weaknesses?.length ? (
                        summary.weaknesses.map(
                            (w: string, idx: number) => (
                                <div
                                    key={idx}
                                    style={{
                                        fontSize: 13,
                                        color: "var(--color-warning)",
                                        background: "var(--color-warning-bg)",
                                        padding: "6px 10px",
                                        borderRadius: 6,
                                        marginBottom: 6,
                                    }}
                                >
                                    • {w}
                                </div>
                            )
                        )
                    ) : (
                        <span
                            style={{ fontSize: 12, color: "var(--color-success)" }}
                        >
                            Các dự án đều đáp ứng chuẩn rất tốt!
                        </span>
                    )}
                </div>
            </div>

            {summary.recommendation && (
                <div
                    style={{
                        background: "var(--color-primary-subtle)",
                        border: "1px solid var(--color-border-light)",
                        borderRadius: 10,
                        padding: "14px 18px",
                        fontSize: 13.5,
                        color: "var(--color-primary-hover)",
                        lineHeight: 1.6,
                    }}
                >
                    <strong>Nhận xét cho Nhà tuyển dụng / HR: </strong>
                    {summary.recommendation}
                </div>
            )}
        </div>
    );
}

export default ReportInsights;
