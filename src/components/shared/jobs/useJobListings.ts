import { useEffect, useState } from "react";
import type { JobPreview } from "../../../types/jobTypes";

type JobLoader = (signal: AbortSignal) => Promise<JobPreview[]>;

export function useJobListings(load: JobLoader) {
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{ attempt: number; jobs: JobPreview[]; error: boolean }>();
    const current = result?.attempt === attempt ? result : undefined;

    useEffect(() => {
        const controller = new AbortController();
        void load(controller.signal).then((jobs) => {
            if (!controller.signal.aborted) setResult({ attempt, jobs, error: false });
        }).catch(() => {
            if (!controller.signal.aborted) setResult({ attempt, jobs: [], error: true });
        });
        return () => controller.abort();
    }, [load, attempt]);

    return {
        jobs: current?.jobs ?? [],
        loading: !current,
        error: current?.error ?? false,
        reload: () => setAttempt((value) => value + 1),
    };
}
