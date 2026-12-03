import { useOutletContext } from "react-router-dom";
import type { RecruitmentData } from "../../../../types/recruitmentTypes";

import type { PreviewPipeline, Submission } from "./submissions";

export interface WorkspaceContext {
    retryDirectory: () => void;
    directoryState: "loading" | "ready" | "error";
    data: RecruitmentData;
    pipeline: PreviewPipeline;
    setPreviewEnabled: (enabled: boolean) => void;
    review: (id: string, stage: Submission["stage"]) => void;
    save: (data: RecruitmentData) => void;
}

export function useRecruitment() {
    return useOutletContext<WorkspaceContext>();
}
