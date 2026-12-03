import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CircleAlert } from "lucide-react";

import { Button, Spinner } from "../../../../components/common";
import { ROUTES } from "../../../../routers/routePaths";
import {
    loadRecruiterSample,
    saveRecruiterSample,
} from "../../../../services/recruiterMockService";
import type { RecruitmentData } from "../../../../types/recruitmentTypes";
import type { RecruitmentContext } from "./useRecruitment";
import sharedStyles from "../recruitment-ui/RecruitmentUI.module.css";
import styles from "./RecruitmentDataProvider.module.css";

const titles = {
    [ROUTES.RECRUITER.CANDIDATES]: "Ứng viên phù hợp",
    [ROUTES.RECRUITER.INTERVIEWS]: "Lịch phỏng vấn",
    [ROUTES.RECRUITER.DASHBOARD]: "Tổng quan tuyển dụng",
};

function RecruitmentDataProvider() {
    const { pathname } = useLocation();
    const [sample, setSample] = useState<Awaited<ReturnType<typeof loadRecruiterSample>> | null>(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        void loadRecruiterSample(
            localStorage.getItem("accessToken") ?? "",
            controller.signal
        )
            .then((result) => {
                if (!controller.signal.aborted) setSample(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError(true);
            });
        return () => controller.abort();
    }, [attempt]);

    function save(data: RecruitmentData) {
        if (!sample) throw new Error("Chưa tải được dữ liệu mẫu.");
        saveRecruiterSample(sample.key, data);
        setSample({ ...sample, data });
    }

    const context: RecruitmentContext | null = sample ? { data: sample.data, save } : null;
    const title = titles[pathname.replace(/\/$/, "")] || "Tuyển dụng";

    return (
        <div className={sharedStyles.page}>
            {!sample && (
                <div className={sharedStyles.heading}>
                    <h1>{title}</h1>
                </div>
            )}
            {error ? (
                <section
                    className={sharedStyles.state}
                    role="alert"
                >
                    <CircleAlert size={32} />
                    <h2>Không thể tải dữ liệu tuyển dụng</h2>
                    <p>Hãy kiểm tra kết nối và quyền lưu trữ của trình duyệt.</p>
                    <Button
                        onClick={() => {
                            setError(false);
                            setAttempt((current) => current + 1);
                        }}
                    >
                        Thử lại
                    </Button>
                </section>
            ) : context ? (
                <Outlet context={context} />
            ) : (
                <section
                    className={styles.loading}
                    aria-busy="true"
                >
                    <Spinner label="Đang tải dữ liệu tuyển dụng…" />
                    <div
                        className={styles.skeletonCards}
                        aria-hidden="true"
                    >
                        <i />
                        <i />
                        <i />
                    </div>
                    <div
                        className={styles.skeletonList}
                        aria-hidden="true"
                    >
                        <i />
                        <i />
                        <i />
                    </div>
                </section>
            )}
        </div>
    );
}

export default RecruitmentDataProvider;
