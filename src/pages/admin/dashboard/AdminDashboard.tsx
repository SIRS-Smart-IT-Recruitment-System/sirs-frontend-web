import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../../layouts/templates/main-layout/MainLayout";
import AdminDashboardView from "../../../features/admin/dashboard/AdminDashboard";
import { ROUTES } from "../../../routers/routePaths";
import { adminService } from "../../../services/adminService";
import type { AdminDashboardStats, DashboardGranularity } from "../../../types/adminTypes";

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [startDate,   setStartDate]   = useState("2026-05-01");
    const [endDate,     setEndDate]     = useState("2026-11-27");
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
            console.error("Lỗi tải thống kê Admin Dashboard:", err);
            setError("Không thể tải dữ liệu thống kê quản trị.");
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
        <MainLayout role="admin" userName="Quản trị viên" userRole="Admin">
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
        </MainLayout>
    );
}
