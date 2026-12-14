import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import { Button } from "../../../../components/common";
import { ROUTES } from "../../../../routers/routePaths";
import { loadRecruiterSample, saveRecruiterSample } from "../../../../services/recruiterMockService";
import { createPreviewPipeline, emptyPipeline, type PreviewPipeline, type Submission } from "./submissions";
import type { RecruitmentData } from "../../../../types/recruitmentTypes";
import type { WorkspaceContext } from "./useRecruitment";
import styles from "../recruitment-ui/RecruitmentUI.module.css";


const emptyDirectory: RecruitmentData = {
    applications: [], interviews: [], openJobs: [], interviewers: ["Ban Kỹ Thuật", "Bộ Phận Tuyển Dụng"],
};

export default function RecruitmentDataProvider() {
    const { pathname } = useLocation();
    const [sample, setSample] = useState<Awaited<ReturnType<typeof loadRecruiterSample>> | null>(null);
    const previewKey = "sirs.ats.preview.v1." + (localStorage.getItem("accountEmail") ?? "");
    const [pipeline, setPipeline] = useState<PreviewPipeline>(() => {
        try {
            const cached = JSON.parse(sessionStorage.getItem(previewKey) ?? "null") as PreviewPipeline | null;
            if (cached && Array.isArray(cached.submissions) && Array.isArray(cached.interviews)) return cached;
        } catch { /* An invalid preview can be restarted. */ }
        return emptyPipeline;
    });
    const [storageError, setStorageError] = useState("");
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        loadRecruiterSample(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setSample(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError(true);
            });
        return () => controller.abort();
    }, [attempt]);

    function persist(next: PreviewPipeline) {
        sessionStorage.setItem(previewKey, JSON.stringify(next));
        setPipeline(next);
        setStorageError("");
    }
    function setPreviewEnabled(enabled: boolean) {
        try {
            persist(enabled && !pipeline.submissions.length ? createPreviewPipeline() : { ...pipeline, enabled });
        } catch {
            setStorageError("Không lưu được chế độ thử nghiệm trong phiên.");
        }
    }

    function review(id: string, stage: Submission["stage"]) {
        if (!pipeline.enabled) return;
        persist({ ...pipeline, submissions: pipeline.submissions.map(item => item.id === id ? { ...item, stage } : item) });
    }

    const base = sample?.data ?? emptyDirectory;
    const data = pipeline.enabled ? { ...base, interviews: [...base.interviews, ...pipeline.interviews] } : base;
    function save(updated: RecruitmentData) {
        const demoIds = new Set(pipeline.submissions.map(item => item.id));
        const demoMeetings = updated.interviews.filter(m => demoIds.has(m.applicationId));
        if (pipeline.enabled && (demoMeetings.length !== pipeline.interviews.length ||
            demoMeetings.some((meeting, index) => meeting !== pipeline.interviews[index]))) {
            persist({ ...pipeline, interviews: demoMeetings });
            return;
        }
        if (!sample) throw new Error("Chưa tải được danh sách Git.");
        const next = { ...updated, interviews: updated.interviews.filter(m => !demoIds.has(m.applicationId)) };
        saveRecruiterSample(sample.key, next);
        setSample({ ...sample, data: next });
    }
    function retryDirectory() {
        setError(false);
        setAttempt(n => n + 1);
    }
    const context: WorkspaceContext = { retryDirectory, data, save, pipeline, review, setPreviewEnabled, directoryState: sample ? "ready" : error ? "error" : "loading" };
    return (
        <div className={styles.page}>
            {error && pipeline.enabled && pathname === ROUTES.RECRUITER.INTERVIEWS && (
                <section className={styles.state} role="alert">
                    <CircleAlert size={32} />
                    <h2>Không thể tải danh sách đối sánh Git</h2>
                    <p>Hãy kiểm tra kết nối và quyền lưu trữ của trình duyệt.</p>
                    <Button onClick={retryDirectory}>
                        Thử lại
                    </Button>
                </section>
            )}
            {storageError && <p className={styles.error} role="alert">{storageError}</p>}
            <Outlet context={context} />
        </div>
    );
}
