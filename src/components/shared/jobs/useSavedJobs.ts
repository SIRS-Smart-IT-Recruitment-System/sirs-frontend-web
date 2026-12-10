import { useState } from "react";

function loadSavedJobs(key?: string) {
    try {
        const stored: unknown = key ? JSON.parse(localStorage.getItem(key) ?? "[]") : [];
        return new Set<string>(
            Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : []
        );
    } catch {
        return new Set<string>();
    }
}

export function useSavedJobs(key?: string) {
    const [saved, setSaved] = useState(() => loadSavedJobs(key));

    function toggleSaved(id: string) {
        const next = new Set(saved);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSaved(next);

        if (key) {
            try {
                localStorage.setItem(key, JSON.stringify([...next]));
            } catch {
                // The current page still works when storage is unavailable.
            }
        }
    }

    return { saved, toggleSaved };
}
