import { useLocation, useNavigate } from "react-router-dom";

export const jobCatalogSalaryOptions = [20, 40, 60, 90];

export function scrollToJobResults() {
    document.getElementById("ket-qua")?.scrollIntoView();
}

export function useJobCatalogSearch() {
    const { search, hash } = useLocation();
    const navigate = useNavigate();
    const params = new URLSearchParams(search);

    function setParams(next: URLSearchParams) {
        navigate({ search: next.toString(), hash });
    }

    function update(filters: Record<string, string>) {
        const next = new URLSearchParams(params);
        next.delete("page");
        for (const [name, value] of Object.entries(filters)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        setParams(next);
    }

    function submitSearch(filters: Record<string, string>) {
        update(filters);
        scrollToJobResults();
    }

    return { params, search, setParams, update, submitSearch };
}
