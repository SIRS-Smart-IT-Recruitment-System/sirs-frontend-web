import { useLayoutEffect, useRef } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { ROUTES } from "./routePaths";

function scrollToTop() {
    const options: ScrollToOptions = {
        top: 0,
        left: 0,
        behavior: "instant",
    };

    window.scrollTo(options);
    document.querySelectorAll<HTMLElement>("[data-route-scroll]").forEach((panel) => {
        panel.scrollTo(options);
    });
}

function getAnchorId(hash: string) {
    const id = hash.slice(1);
    try {
        return decodeURIComponent(id);
    } catch {
        return id;
    }
}

function RouteScroll() {
    const { pathname, search, hash } = useLocation();
    const pagePath = matchPath(ROUTES.RECRUITER.JOB_CREATE, pathname)
        ? ROUTES.RECRUITER.JOBS
        : pathname;
    const anchorSearch = hash ? search : "";
    const previousPage = useRef<string | null>(null);

    useLayoutEffect(() => {
        const original = window.history.scrollRestoration;
        window.history.scrollRestoration = "manual";
        return () => {
            window.history.scrollRestoration = original;
        };
    }, []);

    useLayoutEffect(() => {
        const pageChanged = previousPage.current !== pagePath;
        previousPage.current = pagePath;

        if (hash.length < 2) {
            if (pageChanged) scrollToTop();
            return;
        }

        const anchorId = getAnchorId(hash);
        function revealAnchor() {
            const anchor = document.getElementById(anchorId);
            anchor?.scrollIntoView({
                behavior: "instant",
                block: "start",
                inline: "nearest",
            });
            return Boolean(anchor);
        }

        if (revealAnchor()) return;
        if (pageChanged) scrollToTop();

        const observer = new MutationObserver(() => {
            if (revealAnchor()) observer.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, [pagePath, hash, anchorSearch]);

    return null;
}

export default RouteScroll;
