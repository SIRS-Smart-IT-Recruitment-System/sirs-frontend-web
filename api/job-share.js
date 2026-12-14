import { readFile } from "node:fs/promises";

const jobId = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const gateway = process.env.VITE_API_BASE_URL?.trim() || "https://sirs-api-gateway-production.up.railway.app";
const site = "https://sirs-frontend-web.vercel.app";

function escapeHtml(value) {
    return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

async function getPreview(id) {
    // Only fetch what an unauthenticated visitor can see. Never forward cookies or tokens.
    const response = await fetch(new URL("/api/v1/jobs/" + id, gateway), {
        signal: AbortSignal.timeout(4000),
        redirect: "error",
    });
    if (!response.ok) return "";
    const job = await response.json();
    if (job?.id !== id || job.status !== "OPEN" || !job.title?.trim()) return "";

    const title = escapeHtml([job.title, job.companyName].filter(Boolean).join(" tại "));
    const skills = Array.isArray(job.requiredSkills) ? job.requiredSkills.slice(0, 6).join(", ") : "";
    const summary = [job.location, skills].filter(Boolean).join(" · ") || "Xem chi tiết và ứng tuyển trên SIRS.";
    const description = escapeHtml(summary.slice(0, 200));
    return `<title>${title} | SIRS</title>
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="vi_VN" />
    <meta property="og:site_name" content="SIRS" />
    <meta property="og:url" content="${site}/jobs/${id}?share=facebook" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${site}/sirs-app-icon-1024x1024.png" />
    <meta property="og:image:width" content="1024" />
    <meta property="og:image:height" content="1024" />
    <meta property="og:image:alt" content="SIRS" />`;
}

export default async function jobShare(req, res) {
    const { id } = req.query;
    res.setHeader("Cache-Control", "no-store");
    if (typeof id !== "string" || !jobId.test(id)) return res.status(404).end();

    // Serve the same React app to visitors and crawlers, with preview data in the initial HTML.
    const [html, preview] = await Promise.all([
        readFile("dist/index.html", "utf8").catch(() => null),
        getPreview(id).catch(() => ""),
    ]);
    if (!html) return res.redirect(302, "/jobs/" + id);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(preview ? html.replace(/<title>[^<]*<\/title>/, () => preview) : html);
}
