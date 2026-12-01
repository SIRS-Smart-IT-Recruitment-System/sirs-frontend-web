/**
 * features/admin/dashboard/AdminDashboard.tsx
 * Chỉ chứa giao diện (pure UI) cho Admin Dashboard:
 *   – AdminKpiCards       : 5 thẻ KPI tổng quan
 *   – AdminActivityChart  : Biểu đồ cột nhóm 3 chỉ số
 *   – AdminActionQueues   : 2 hàng đợi hành động
 *   – AdminDashboardView  : Giao diện tổng thể nhận dữ liệu & callbacks từ Page
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
    Users,
    Building2,
    BriefcaseBusiness,
    FileText,
    GitBranch,
    ArrowRight,
    CalendarDays,
    Info,
    RefreshCw,
    ShieldAlert,
} from "lucide-react";

import { Badge, Button, Spinner } from "../../../components/common";
import type { AdminDashboardStats, DashboardGranularity } from "../../../types/adminTypes";
import { formatDateVi, formatNumberVi } from "../adminFormatters";
import shared from "../adminShared.module.css";
import styles from "./AdminDashboard.module.css";

/* ─────────────────────────── AdminKpiCards ─────────────────────────── */
interface AdminKpiCardsProps {
    stats: AdminDashboardStats;
}

export function AdminKpiCards({ stats }: AdminKpiCardsProps) {
    return (
        <section className={styles.kpiGrid} aria-label="Thống kê tổng quan">
            <div className={styles.kpiCard}>
                <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>Tổng người dùng</span>
                    <div className={`${styles.kpiIcon} ${styles.iconBlue}`}><Users size={20} /></div>
                </div>
                <div className={styles.kpiValue}>{formatNumberVi(stats.totalUsers)}</div>
                <div className={styles.kpiSub}>
                    <span>{formatNumberVi(stats.totalCandidates)} Ứng viên</span>
                    <span>•</span>
                    <span>{formatNumberVi(stats.totalRecruiters)} NTD</span>
                </div>
            </div>

            <div className={styles.kpiCard}>
                <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>Doanh nghiệp</span>
                    <div className={`${styles.kpiIcon} ${styles.iconIndigo}`}><Building2 size={20} /></div>
                </div>
                <div className={styles.kpiValue}>{formatNumberVi(stats.totalCompanies)}</div>
                <div className={styles.kpiSub}>
                    <Badge variant="warning" size="sm">{stats.pendingCompanies} chờ duyệt</Badge>
                    <span>{stats.verifiedCompanies} đã duyệt</span>
                </div>
            </div>

            <div className={styles.kpiCard}>
                <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>Tin tuyển dụng</span>
                    <div className={`${styles.kpiIcon} ${styles.iconGreen}`}><BriefcaseBusiness size={20} /></div>
                </div>
                <div className={styles.kpiValue}>{formatNumberVi(stats.totalJobs)}</div>
                <div className={styles.kpiSub}>
                    <span>{stats.activeJobs} đang hiển thị</span>
                    <span>•</span>
                    <span>{stats.hiddenJobs + stats.removedJobs} ẩn/gỡ</span>
                </div>
            </div>

            <div className={styles.kpiCard}>
                <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>Lượt nộp CV</span>
                    <div className={`${styles.kpiIcon} ${styles.iconAmber}`}><FileText size={20} /></div>
                </div>
                <div className={styles.kpiValue}>{formatNumberVi(stats.totalCvSubmissions)}</div>
                <div className={styles.kpiSub}><span>Trong khoảng ngày đã chọn</span></div>
            </div>

            <div className={styles.kpiCard}>
                <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>Lượt phân tích Git</span>
                    <div className={`${styles.kpiIcon} ${styles.iconCyan}`}><GitBranch size={20} /></div>
                </div>
                <div className={styles.kpiValue}>{formatNumberVi(stats.totalGitAnalyses)}</div>
                <div className={styles.kpiSub}><span>Xác thực năng lực GitHub</span></div>
            </div>
        </section>
    );
}

/* ─────────────────────── AdminActivityChart ───────────────────────── */
type SeriesKey = "newUsers" | "cvSubmissions" | "gitAnalyses";

const SERIES_META: {
    key: SeriesKey; label: string; color: string;
    gradId: string; gradTop: string; gradBottom: string;
}[] = [
    { key: "newUsers",      label: "Người dùng mới", color: "#2563EB", gradId: "gradUsers", gradTop: "#60A5FA", gradBottom: "#2563EB" },
    { key: "cvSubmissions", label: "Lượt nộp CV",    color: "#F59E0B", gradId: "gradCv",    gradTop: "#FBBF24", gradBottom: "#D97706" },
    { key: "gitAnalyses",   label: "Phân tích Git",  color: "#10B981", gradId: "gradGit",   gradTop: "#34D399", gradBottom: "#059669" },
];

const GRAN_OPTIONS: { label: string; value: DashboardGranularity }[] = [
    { label: "Ngày", value: "DAY" }, { label: "Tháng", value: "MONTH" }, { label: "Năm", value: "YEAR" },
];

interface AdminActivityChartProps {
    stats: AdminDashboardStats | null;
    startDate: string;
    endDate: string;
    granularity: DashboardGranularity;
    onGranularityChange: (g: DashboardGranularity) => void;
}

export function AdminActivityChart({
    stats, startDate, endDate, granularity, onGranularityChange,
}: AdminActivityChartProps) {
    const chartWrapRef = useRef<HTMLDivElement>(null);
    const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
        newUsers: true, cvSubmissions: true, gitAnalyses: true,
    });
    const [hoveredIndex,  setHoveredIndex]  = useState<number | null>(null);
    const [hoveredSeries, setHoveredSeries] = useState<SeriesKey | null>(null);
    const [chartWidth,    setChartWidth]    = useState(1120);

    useEffect(() => {
        const el = chartWrapRef.current;
        if (!el) return;
        const update = () => { if (el.clientWidth > 0) setChartWidth(Math.max(560, Math.round(el.clientWidth))); };
        update();
        if (typeof ResizeObserver !== "undefined") {
            const obs = new ResizeObserver(update);
            obs.observe(el);
            return () => obs.disconnect();
        }
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [stats]);

    const activeSeriesList = useMemo(() => SERIES_META.filter((s) => visibleSeries[s.key]), [visibleSeries]);

    const toggleSeries = (key: SeriesKey) => {
        setVisibleSeries((prev) => {
            if (prev[key] && Object.values(prev).filter(Boolean).length === 1) return prev;
            return { ...prev, [key]: !prev[key] };
        });
    };

    const chartModel = useMemo(() => {
        const points = stats?.trends ?? [];
        const W = chartWidth, H = 255, pT = 26, pB = 30, pL = 42, pR = 14;
        const pH = H - pT - pB, pW = W - pL - pR;
        const count = Math.max(1, points.length), slotW = pW / count;
        const sc = Math.max(1, activeSeriesList.length), gap = sc > 1 ? 5 : 0;
        const bw = Math.min(34, Math.max(10, (slotW * 0.72 - gap * (sc - 1)) / sc));
        const gw = bw * sc + gap * (sc - 1);
        const vals = points.flatMap((p) => activeSeriesList.map((s) => p[s.key]));
        const rawMax = Math.max(10, ...vals);
        const step = rawMax > 500 ? 100 : rawMax > 100 ? 50 : 10;
        const yMax = Math.ceil((rawMax * 1.15) / step) * step;
        const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({ ratio: r, y: pT + pH * (1 - r), value: Math.round(yMax * r) }));
        const items = points.map((pt, i) => {
            const cx = pL + slotW * (i + 0.5), gsx = cx - gw / 2;
            const bars = activeSeriesList.map((s, si) => {
                const v = pt[s.key], bh = Math.max(10, Math.round((v / yMax) * pH)), by = pT + pH - bh, bx = gsx + si * (bw + gap);
                return { ...s, value: v, barX: bx, barY: by, barWidth: bw, barHeight: bh, barCenterX: bx + bw / 2 };
            });
            return { ...pt, idx: i, centerX: cx, slotX: pL + slotW * i, slotWidth: slotW, bars, leftPercent: (cx / W) * 100 };
        });
        return { svgWidth: W, svgHeight: H, padTop: pT, padLeft: pL, padRight: pR, plotHeight: pH, baselineY: pT + pH, barWidth: bw, yTicks, items };
    }, [activeSeriesList, chartWidth, stats]);

    const periodTotals = useMemo(() => {
        const pts = stats?.trends ?? [];
        return { newUsers: pts.reduce((a, p) => a + p.newUsers, 0), cvSubmissions: pts.reduce((a, p) => a + p.cvSubmissions, 0), gitAnalyses: pts.reduce((a, p) => a + p.gitAnalyses, 0) };
    }, [stats]);

    const hoveredItem = hoveredIndex !== null ? chartModel.items[hoveredIndex] ?? null : null;

    return (
        <section className={styles.chartSection}>
            <div className={styles.sectionHeader}>
                <div>
                    <h2 className={styles.sectionTitle}>Thống kê Người dùng, Nộp CV &amp; Phân tích Git</h2>
                    <p className={styles.sectionSubtitle}>
                        Khoảng thời gian: {formatDateVi(startDate)} – {formatDateVi(endDate)} • Bấm thẻ để bật/tắt chỉ số
                    </p>
                </div>
                <div className={styles.granularityGroup} role="group" aria-label="Phân theo thời gian">
                    {GRAN_OPTIONS.map((opt) => (
                        <button key={opt.value} type="button"
                            className={`${styles.granularityBtn} ${granularity === opt.value ? styles.granularityBtnActive : ""}`}
                            onClick={() => onGranularityChange(opt.value)}>
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.summaryChips}>
                {SERIES_META.map((s) => {
                    const isOn = visibleSeries[s.key];
                    return (
                        <button key={s.key} type="button"
                            className={`${styles.seriesChip} ${isOn ? styles.seriesChipActive : styles.seriesChipOff}`}
                            onClick={() => toggleSeries(s.key)}
                            onMouseEnter={() => setHoveredSeries(s.key)}
                            onMouseLeave={() => setHoveredSeries(null)}>
                            <span className={styles.seriesDot} style={{ backgroundColor: s.color }} />
                            <span>{s.label}:</span>
                            <strong>{formatNumberVi(periodTotals[s.key])}</strong>
                        </button>
                    );
                })}
            </div>

            <div className={styles.chartWrap} ref={chartWrapRef}>
                {hoveredItem && (
                    <div className={styles.tooltip} style={{ left: `${Math.min(88, Math.max(12, hoveredItem.leftPercent))}%` }}>
                        <div className={styles.tooltipTitle}>Kỳ {hoveredItem.label}</div>
                        <div className={styles.tooltipRow}><span style={{ color: "#93C5FD" }}>Người dùng mới:</span><strong>{formatNumberVi(hoveredItem.newUsers)}</strong></div>
                        <div className={styles.tooltipRow}><span style={{ color: "#FCD34D" }}>Lượt nộp CV:</span><strong>{formatNumberVi(hoveredItem.cvSubmissions)}</strong></div>
                        <div className={styles.tooltipRow}><span style={{ color: "#6EE7B7" }}>Phân tích Git:</span><strong>{formatNumberVi(hoveredItem.gitAnalyses)}</strong></div>
                    </div>
                )}
                <svg className={styles.chartSvg} viewBox={`0 0 ${chartModel.svgWidth} ${chartModel.svgHeight}`}
                    role="img" aria-label="Biểu đồ 3 chỉ số">
                    <defs>
                        {SERIES_META.map((s) => (
                            <linearGradient key={s.gradId} id={s.gradId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={s.gradTop} />
                                <stop offset="100%" stopColor={s.gradBottom} />
                            </linearGradient>
                        ))}
                    </defs>

                    {chartModel.yTicks.map((tick) => (
                        <g key={tick.ratio}>
                            <text x={chartModel.padLeft - 8} y={tick.y + 4} textAnchor="end" fill="#94A3B8" fontSize="11" fontWeight="500">
                                {formatNumberVi(tick.value)}
                            </text>
                            <line x1={chartModel.padLeft} y1={tick.y} x2={chartModel.svgWidth - chartModel.padRight} y2={tick.y}
                                stroke={tick.ratio === 0 ? "#CBD5E1" : "#E2E8F0"}
                                strokeWidth={tick.ratio === 0 ? 1.25 : 1}
                                strokeDasharray={tick.ratio === 0 ? undefined : "4 4"} />
                        </g>
                    ))}

                    {chartModel.items.map((item) => {
                        const isHov = hoveredIndex === item.idx;
                        return (
                            <g key={item.label} className={styles.chartSlot}
                                onMouseEnter={() => setHoveredIndex(item.idx)}
                                onMouseLeave={() => setHoveredIndex(null)}>
                                <rect x={item.slotX + 2} y={chartModel.padTop}
                                    width={Math.max(4, item.slotWidth - 4)} height={chartModel.plotHeight}
                                    rx={8} fill={isHov ? "rgba(37,99,235,0.05)" : "transparent"} />
                                {item.bars.map((bar) => {
                                    const dim = (hoveredIndex !== null && !isHov) || (hoveredSeries !== null && hoveredSeries !== bar.key);
                                    return (
                                        <g key={bar.key} style={{ opacity: dim ? 0.35 : 1, transition: "opacity 0.15s ease" }}>
                                            <rect x={bar.barX} y={bar.barY} width={bar.barWidth} height={bar.barHeight} rx={4} ry={4} fill={`url(#${bar.gradId})`} />
                                            {chartModel.barWidth >= 18 && (
                                                <text x={bar.barCenterX} y={bar.barY - 5} textAnchor="middle" fill={bar.color} fontSize="10.5" fontWeight="700">
                                                    {formatNumberVi(bar.value)}
                                                </text>
                                            )}
                                        </g>
                                    );
                                })}
                                <text x={item.centerX} y={chartModel.baselineY + 20} textAnchor="middle"
                                    fill={isHov ? "#1554A5" : "#64748B"} fontSize="11.5" fontWeight={isHov ? "700" : "500"}>
                                    {item.label}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
        </section>
    );
}

/* ─────────────────────── AdminActionQueues ────────────────────────── */
interface AdminActionQueuesProps {
    stats: AdminDashboardStats;
    onNavigateCompanies: () => void;
    onNavigateJobs: () => void;
}

export function AdminActionQueues({ stats, onNavigateCompanies, onNavigateJobs }: AdminActionQueuesProps) {
    return (
        <section className={styles.queuesGrid}>
            <div className={styles.queueCard}>
                <div className={styles.queueHeader}>
                    <div>
                        <h2 className={styles.queueTitle}>Doanh nghiệp chờ duyệt</h2>
                        <p className={styles.queueSubtitle}>Cần đối chiếu giấy phép kinh doanh &amp; MST</p>
                    </div>
                    <button type="button" className={styles.linkBtn} onClick={onNavigateCompanies}>
                        Xem tất cả <ArrowRight size={15} />
                    </button>
                </div>
                {stats.pendingCompanyQueue.length === 0 ? (
                    <div className={shared.emptyState}><p>Không còn doanh nghiệp nào đang chờ duyệt.</p></div>
                ) : (
                    <div className={styles.queueList}>
                        {stats.pendingCompanyQueue.slice(0, 4).map((comp) => (
                            <div className={styles.queueItem} key={comp.companyId}>
                                <div className={styles.queueInfo}>
                                    <div className={styles.queueName}>{comp.companyName}</div>
                                    <div className={styles.queueMeta}>MST: {comp.businessRegistrationNumber} • Gửi ngày {formatDateVi(comp.submittedAt)}</div>
                                </div>
                                <Button variant="outline" onClick={onNavigateCompanies}>Xét duyệt</Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.queueCard}>
                <div className={styles.queueHeader}>
                    <div>
                        <h2 className={styles.queueTitle}>Tin tuyển dụng bị báo cáo</h2>
                        <p className={styles.queueSubtitle}>Kiểm tra dấu hiệu spam, lừa đảo hoặc sai tiêu chuẩn</p>
                    </div>
                    <button type="button" className={styles.linkBtn} onClick={onNavigateJobs}>
                        Kiểm duyệt ngay <ArrowRight size={15} />
                    </button>
                </div>
                {stats.flaggedJobQueue.length === 0 ? (
                    <div className={shared.emptyState}><p>Chưa có tin tuyển dụng nào bị báo cáo.</p></div>
                ) : (
                    <div className={styles.queueList}>
                        {stats.flaggedJobQueue.slice(0, 4).map((job) => (
                            <div className={styles.queueItem} key={job.jobId}>
                                <div className={styles.queueInfo}>
                                    <div className={styles.queueName}>{job.title}</div>
                                    <div className={styles.queueMeta}>{job.companyName} • {job.reportCount} báo cáo</div>
                                </div>
                                <Badge variant="danger" size="sm">{job.reportCount} report</Badge>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

/* ─────────────────────── AdminDashboardView (Pure UI) ────────────────────────── */
export interface AdminDashboardViewProps {
    startDate: string;
    endDate: string;
    granularity: DashboardGranularity;
    stats: AdminDashboardStats | null;
    isLoading: boolean;
    error: string;
    onStartDateChange: (value: string) => void;
    onEndDateChange: (value: string) => void;
    onGranularityChange: (value: DashboardGranularity) => void;
    onRefresh: () => void;
    onNavigateCompanies: () => void;
    onNavigateJobs: () => void;
}

export default function AdminDashboardView({
    startDate,
    endDate,
    granularity,
    stats,
    isLoading,
    error,
    onStartDateChange,
    onEndDateChange,
    onGranularityChange,
    onRefresh,
    onNavigateCompanies,
    onNavigateJobs,
}: AdminDashboardViewProps) {
    const startInputRef = useRef<HTMLInputElement>(null);
    const endInputRef   = useRef<HTMLInputElement>(null);

    const openCalendarPicker = (input: HTMLInputElement | null) => {
        if (!input) return;
        try {
            if ("showPicker" in input && typeof input.showPicker === "function") {
                input.showPicker();
            } else {
                input.focus();
            }
        } catch {
            input.focus();
        }
    };

    return (
        <div className={shared.page}>
            <div className={shared.pageHeader}>
                <div className={shared.pageTitle}>
                    <h1>TỔNG QUAN QUẢN TRỊ</h1>
                    <p>Theo dõi số liệu vận hành toàn sàn theo lịch ngày/tháng/năm tùy chọn.</p>
                </div>

                <div className={shared.headerActions}>
                    <div className={styles.dateFilterBar}>
                        <div
                            className={styles.datePickerField}
                            onClick={() => openCalendarPicker(startInputRef.current)}
                        >
                            <CalendarDays size={15} color="#1554A5" />
                            <span className={styles.dateLabel}>Từ</span>
                            <input
                                ref={startInputRef}
                                type="date"
                                aria-label="Từ ngày"
                                className={styles.dateInput}
                                value={startDate}
                                max={endDate}
                                onChange={(e) => onStartDateChange(e.target.value)}
                            />
                        </div>

                        <span className={styles.dateSeparator}>→</span>

                        <div
                            className={styles.datePickerField}
                            onClick={() => openCalendarPicker(endInputRef.current)}
                        >
                            <CalendarDays size={15} color="#1554A5" />
                            <span className={styles.dateLabel}>Đến</span>
                            <input
                                ref={endInputRef}
                                type="date"
                                aria-label="Đến ngày"
                                className={styles.dateInput}
                                value={endDate}
                                min={startDate}
                                onChange={(e) => onEndDateChange(e.target.value)}
                            />
                        </div>
                    </div>

                    <Button variant="outline" onClick={onRefresh} disabled={isLoading}>
                        <RefreshCw size={15} />
                        Làm mới
                    </Button>
                </div>
            </div>

            {stats?.isMockData && (
                <div className={shared.mockNotice} role="status">
                    <Info size={16} />
                    <span>
                        Đang hiển thị dữ liệu mô phỏng (chế độ dev) do API{" "}
                        <code>/api/v1/admin/dashboard</code> chưa phản hồi.
                    </span>
                </div>
            )}

            {isLoading ? (
                <div className={shared.loadingCenter}>
                    <Spinner size="lg" label="Đang tải thống kê toàn sàn..." />
                </div>
            ) : error ? (
                <div className={shared.tableCard}>
                    <div className={shared.emptyState}>
                        <ShieldAlert size={36} color="#EF4444" />
                        <p>{error}</p>
                    </div>
                </div>
            ) : stats ? (
                <>
                    <AdminKpiCards stats={stats} />
                    <AdminActivityChart
                        stats={stats}
                        startDate={startDate}
                        endDate={endDate}
                        granularity={granularity}
                        onGranularityChange={onGranularityChange}
                    />
                    <AdminActionQueues
                        stats={stats}
                        onNavigateCompanies={onNavigateCompanies}
                        onNavigateJobs={onNavigateJobs}
                    />
                </>
            ) : null}
        </div>
    );
}
