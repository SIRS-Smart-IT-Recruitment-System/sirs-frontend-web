import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { default: VerificationReport } = await vite.ssrLoadModule(
    "/src/features/candidate/git-verification/verification-report/VerificationReport.tsx"
);

function renderSheet(overrides) {
    const html = renderToStaticMarkup(createElement(VerificationReport, {
        candidateName: "Nguyễn Minh Anh",
        githubUsername: "example",
        report: {
            overallScore: 44.4, contributionScore: 23.8, bestPracticeScore: 3.3,
            consistencyScore: 15, complexityScore: 2.3, analyzedAt: "2026-11-29T14:20:08",
            summaryJson: JSON.stringify({ scoringVersion: 2 }),
            ...overrides,
        },
    }));
    const sheet = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(sheet);
    assert.doesNotMatch(sheet, /<button|NaN|undefined|Invalid Date/);
    return sheet;
}

test("Git print sheet includes the candidate, saved scores, repository snapshot and feedback", () => {
    const html = renderSheet({
        summaryJson: JSON.stringify({ scoringVersion: 2, strengths: ["Có README"], recommendation: "Xem kiểm thử" }),
        evaluatedRepositories: [{
            id: "repo", fullName: "example/backend", repoScore: 0,
            candidateCommitCount: 34, totalCommitCount: 50, candidateCommitRatio: 0.68,
        }],
    });
    for (const value of ["Nguyễn Minh Anh", "@example", "2026", "44,4", "23,8 / 35", "3,3 / 30",
        "15 / 20", "2,3 / 15", "example/backend", "68%", "34/50 commit", "<td>0</td>", "Có README", "Xem kiểm thử"]) {
        assert.ok(html.includes(value), value);
    }
});

test("missing repository data does not fabricate scores or commit percentages", () => {
    assert.match(renderSheet({ evaluatedRepositories: [] }), /chưa lưu chi tiết kho mã/);
    const html = renderSheet({ evaluatedRepositories: [{ id: "empty", repoName: "empty", totalCommitCount: 0 }] });
    assert.match(html, /empty/);
    assert.doesNotMatch(html, /%|<td>0<\/td>/);
});

test("legacy or unreadable summaries keep the total without current scoring criteria", () => {
    for (const summaryJson of ['{"scoringVersion":1}', "invalid"]) {
        const html = renderSheet({ summaryJson });
        assert.match(html, /44,4/);
        assert.match(html, /cách chấm cũ/);
        assert.doesNotMatch(html, /<table/);
    }
});

test("candidate Git reports keep the score and repositories without criteria or suggestion panels", () => {
    const html = renderToStaticMarkup(createElement(VerificationReport, {
        report: {
            overallScore: 50, contributionScore: 25, bestPracticeScore: 10, consistencyScore: 10,
            complexityScore: 5, analyzedAt: "2026-11-29T14:20:08", summaryJson: '{"scoringVersion":2}',
            evaluatedRepositories: [{ id: "1", fullName: "example/project", hasTests: false, hasReadme: true }],
        },
    }));
    const screen = html.replace(/<article\b[^>]*>[\s\S]*?<\/article>/, "");
    assert.match(screen, />50<\/[^>]+>/);
    assert.match(screen, /Chi tiết 1 repository được chấm điểm/);
    assert.doesNotMatch(screen, /Cách tính điểm Git|Điểm theo tiêu chí|Gợi ý cho lần cập nhật tiếp theo/);
    assert.doesNotMatch(screen, /35 × số commit|Căn cứ đánh giá|Mỗi sao 2 điểm|thêm kiểm thử cho luồng chính/);
});

test("saved AI feedback is attributed and shown on screen and in the PDF without recalculating the score", () => {
    const summaryJson = JSON.stringify({
        scoringVersion: 2, feedbackSource: "openai",
        strengths: ["Có README ở 2/2 kho mã."], weaknesses: ["Chưa thấy thư mục kiểm thử ở 1/2 kho mã."],
    });
    const html = renderToStaticMarkup(createElement(VerificationReport, {
        report: { overallScore: 50, analyzedAt: "2026-11-29T14:20:08", summaryJson, evaluatedRepositories: [] },
    }));
    const screen = html.replace(/<article\b[^>]*>[\s\S]*?<\/article>/, "");
    assert.match(screen, /AI nhận xét dựa trên dữ liệu Git tổng hợp/);
    assert.match(screen, />50<\/[^>]+>/);
    const sheet = renderSheet({ summaryJson });
    assert.match(sheet, /Nhận xét của AI về kho mã/);
    for (const output of [screen, sheet]) {
        assert.match(output, /Có README ở 2\/2 kho mã/);
        assert.match(output, /Chưa thấy thư mục kiểm thử ở 1\/2 kho mã/);
        assert.doesNotMatch(output, /Gợi ý cho lần cập nhật tiếp theo|Cách tính điểm Git/);
    }
});

test("fallback and older Git reports are never presented as AI feedback", () => {
    for (const feedbackSource of ["rules", undefined]) {
        const summaryJson = JSON.stringify({ scoringVersion: 2, feedbackSource,
            strengths: ["Có README", null, {}], weaknesses: "bad data" });
        const html = renderToStaticMarkup(createElement(VerificationReport, {
            report: { overallScore: 50, analyzedAt: "2026-11-29T14:20:08", summaryJson, evaluatedRepositories: [] },
        }));
        assert.doesNotMatch(html, /AI nhận xét|Nhận xét của AI|bad data/);
        if (feedbackSource === "rules") assert.match(html, /Nhận xét theo quy tắc của SIRS/);
    }
});
