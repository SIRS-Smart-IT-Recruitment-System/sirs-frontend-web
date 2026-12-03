import { useEffect, useState } from "react";
import type { JobPreview } from "../../../../types/jobTypes";
import { gitAnalysisService } from "../../../../services/gitAnalysisService";

export function useCandidateJobRecommendations(candidateId: string | undefined, jobs: JobPreview[]) {
    const [profileSkills, setProfileSkills] = useState<{ candidateId: string; languages: Set<string> }>();

    useEffect(() => {
        if (!candidateId) return;
        let active = true;
        void gitAnalysisService.getRepositories(candidateId).then((repositories) => {
            const languages = new Set(repositories.flatMap((repo) =>
                repo.primaryLanguage ? [repo.primaryLanguage.trim().toLowerCase()] : []
            ));
            if (active) setProfileSkills({ candidateId, languages });
        }).catch(() => {
            if (active) setProfileSkills({ candidateId, languages: new Set() });
        });
        return () => { active = false; };
    }, [candidateId]);

    const languages = profileSkills?.candidateId === candidateId ? profileSkills?.languages : undefined;
    return new Map(jobs.flatMap((job) => {
        const matches = job.technologies?.filter((skill) => languages?.has(skill.trim().toLowerCase())) ?? [];
        return matches.length ? [[job.id, "Khớp kỹ năng GitHub: " + matches.join(", ")] as const] : [];
    }));
}
