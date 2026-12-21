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
