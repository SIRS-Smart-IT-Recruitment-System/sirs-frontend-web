import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AdminDashboardView from "../../../features/admin/dashboard/AdminDashboard";
import { ROUTES } from "../../../routers/routePaths";
import { adminService } from "../../../services/adminService";
import { apiErrorMessage } from "../../../services/api";
import type { AdminDashboardStats, DashboardGranularity } from "../../../types/adminTypes";

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [startDate,   setStartDate]   = useState(() => new Date(Date.now() - 180 * 86400000).toISOString().slice(0,10));
    const [endDate,     setEndDate]     = useState(() => new Date().toISOString().slice(0,10));
    const [granularity, setGranularity] = useState<DashboardGranularity>("MONTH");
    const [stats,       setStats]       = useState<AdminDashboardStats | null>(null);
    const [isLoading,   setIsLoading]   = useState(true);
    const [error,       setError]       = useState("");

    const loadDashboard = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");
            const data = await adminService.getDashboardStats({ startDate, endDate, granularity });
            setStats(data);
        } catch (err) {
            setError(apiErrorMessage(err, "Không thể tải dữ liệu thống kê quản trị."));
        } finally {
            setIsLoading(false);
        }
    }, [endDate, granularity, startDate]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const handleStartDateChange = (nextStart: string) => {
        if (!nextStart) return;
        setStartDate(nextStart);
        if (nextStart > endDate) setEndDate(nextStart);
    };

    const handleEndDateChange = (nextEnd: string) => {
        if (!nextEnd) return;
        setEndDate(nextEnd);
        if (nextEnd < startDate) setStartDate(nextEnd);
    };

    return (
        <AdminDashboardView
            startDate={startDate}
            endDate={endDate}
            granularity={granularity}
            stats={stats}
            isLoading={isLoading}
            error={error}
            onStartDateChange={handleStartDateChange}
            onEndDateChange={handleEndDateChange}
            onGranularityChange={setGranularity}
            onRefresh={loadDashboard}
            onNavigateCompanies={() => navigate(ROUTES.ADMIN.COMPANIES)}
            onNavigateJobs={() => navigate(ROUTES.ADMIN.JOBS)}
        />
    );
}
