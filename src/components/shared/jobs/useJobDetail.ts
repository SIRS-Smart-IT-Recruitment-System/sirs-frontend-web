import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { jobService } from "../../../services/jobService";
import type { JobPreview } from "../../../types/jobTypes";

export function useJobDetail(id?: string, load = jobService.getJobDetail) {
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{ id: string; attempt: number; job?: JobPreview; error?: string }>();
    const current = result?.id === id && result?.attempt === attempt ? result : undefined;

    useEffect(() => {
        if (!id) return;
        const controller = new AbortController();
        void load(id, controller.signal).then((job) => {
            if (!controller.signal.aborted) setResult({ id, attempt, job });
        }).catch((cause: unknown) => {
            if (controller.signal.aborted) return;
            const missing = isAxiosError(cause) && cause.response?.status === 404;
            setResult({ id, attempt, error: missing ? undefined : "Không tải được chi tiết việc làm." });
        });
        return () => controller.abort();
    }, [id, attempt, load]);

    return {
        job: current?.job,
        error: current?.error,
        loading: Boolean(id && !current),
        reload: () => setAttempt((value) => value + 1),
    };
}
