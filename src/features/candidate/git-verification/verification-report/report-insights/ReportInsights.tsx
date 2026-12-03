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
                background: "#FFFFFF",
                border: "1px solid #E2E8F0",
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
                    color: "#0F172A",
                }}
            >
                <Sparkles size={18} color="#2563EB" />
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
                        background: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        borderRadius: 12,
                        padding: 16,
                    }}
                >
                    <strong
                        style={{
                            fontSize: 13,
                            color: "#10B981",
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
                                        color: "#065F46",
                                        background: "#ECFDF5",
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
                            style={{ fontSize: 12, color: "#94A3B8" }}
                        >
                            Chưa có ghi nhận đặc biệt.
                        </span>
                    )}
                </div>

                <div
                    style={{
                        background: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        borderRadius: 12,
                        padding: 16,
                    }}
                >
                    <strong
                        style={{
                            fontSize: 13,
                            color: "#F59E0B",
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
                                        color: "#92400E",
                                        background: "#FFFBEB",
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
                            style={{ fontSize: 12, color: "#10B981" }}
                        >
                            Các dự án đều đáp ứng chuẩn rất tốt!
                        </span>
                    )}
                </div>
            </div>

            {summary.recommendation && (
                <div
                    style={{
                        background: "#EFF6FF",
                        border: "1px solid #BFDBFE",
                        borderRadius: 10,
                        padding: "14px 18px",
                        fontSize: 13.5,
                        color: "#1E40AF",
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
