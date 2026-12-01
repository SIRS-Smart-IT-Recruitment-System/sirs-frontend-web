import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "../../../layouts/templates/main-layout/MainLayout";
import { Toast } from "../../../components/common";
import JobDetailView from "../../../features/jobs/job-detail/JobDetailView";
import { ROUTES } from "../../../routers/routePaths";
import { jobService } from "../../../services/jobService";
import type { JobItem } from "../../../types/jobTypes";

export default function JobDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [job, setJob] = useState<JobItem | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isMockData, setIsMockData] = useState(false);
    const [error, setError] = useState("");
    const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

    const loadJobDetail = useCallback(async () => {
        if (!id) {
            setError("Mã tin tuyển dụng không hợp lệ.");
            setIsLoading(false);
            return;
        }
        try {
            setIsLoading(true);
            setError("");
            const result = await jobService.getJobById(id);
            setJob(result.job);
            setIsMockData(Boolean(result.isMockData));
        } catch (err) {
            console.error("Lỗi tải chi tiết việc làm:", err);
            setError("Không tìm thấy tin tuyển dụng hoặc dữ liệu chưa sẵn sàng.");
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadJobDetail();
    }, [loadJobDetail]);

    return (
        <MainLayout role="candidate" userRole="Ứng viên">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <JobDetailView
                job={job}
                isLoading={isLoading}
                isMockData={isMockData}
                error={error}
                onBack={() => navigate(ROUTES.CANDIDATE.JOBS)}
                onApply={(selectedJob) =>
                    setToast({
                        message: `Đã ghi nhận yêu cầu ứng tuyển cho vị trí "${selectedJob.title}".`,
                        type: "info",
                    })
                }
            />
        </MainLayout>
    );
}
