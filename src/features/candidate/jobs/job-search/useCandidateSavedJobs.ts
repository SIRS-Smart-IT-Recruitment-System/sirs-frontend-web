import { useSavedJobs } from "../../../../components/shared/jobs/useSavedJobs";

export function useCandidateSavedJobs() {
    const email = localStorage.getItem("accountEmail")?.trim().toLowerCase();
    const phone = localStorage.getItem("accountPhone")?.trim();
    const identifier = email || (phone ? "phone:" + phone : undefined);
    return useSavedJobs(identifier ? "sirs-candidate-saved-jobs:" + identifier : undefined);
}
