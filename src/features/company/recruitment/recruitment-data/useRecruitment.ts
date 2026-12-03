import { useOutletContext } from "react-router-dom";
import type { RecruitmentData } from "../../../../types/recruitmentTypes";

export interface RecruitmentContext {
    data: RecruitmentData;
    save: (data: RecruitmentData) => void;
}

export function useRecruitment() {
    return useOutletContext<RecruitmentContext>();
}
