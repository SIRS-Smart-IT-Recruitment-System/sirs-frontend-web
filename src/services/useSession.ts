import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
    window.addEventListener("storage", notify);
    return () => window.removeEventListener("storage", notify);
}

export function useSession() {
    const token = useSyncExternalStore(subscribe, () => localStorage.getItem("accessToken"));
    const role = useSyncExternalStore(subscribe, () => localStorage.getItem("role"));
    return { token, role: token ? role?.toUpperCase() : undefined };
}
