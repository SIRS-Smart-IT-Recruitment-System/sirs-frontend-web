// Run after npm run build to check the actual Vite document.
import assert from "node:assert/strict";
import test from "node:test";
import jobShare from "../api/job-share.js";

const id = "abcd1234-1234-4321-abcd-0123456789ab";

function render(queryId = id) {
    return jobShare({ query: { id: queryId }, headers: { authorization: "private" } }, {
        setHeader() {},
        status(code) { return { end: () => code }; },
        send(html) { return html; },
    });
}

test("serves public job metadata and the original React entry point", async t => {
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url.pathname, "/api/v1/jobs/" + id);
        assert.equal(options.headers, undefined);
        return Response.json({
            id, status: "OPEN", title: 'Dev "A" <script>$&', companyName: "A & B",
            location: "Hà Nội", requiredSkills: ["Java", "SQL"], recruiterId: "hidden",
        });
    });
    const html = await render();
    assert.match(html, /property="og:title" content="Dev &quot;A&quot; &lt;script&gt;\$&amp; tại A &amp; B"/);
    assert.ok(html.includes('/jobs/' + id + '?share=facebook"'));
    assert.match(html, /Hà Nội · Java, SQL/);
    assert.match(html, /property="og:image"/);
    assert.match(html, /<div id="root">/);
    assert.match(html, /src="\/assets\/index-.*\.js"/);
    assert.doesNotMatch(html, /hidden/);
});

test("closed or unavailable jobs fall back to the React page without job metadata", async t => {
    const fetchJob = t.mock.method(globalThis, "fetch", async () =>
        Response.json({ id, status: "CLOSED", title: "Private title" }));
    assert.doesNotMatch(await render(), /og:title|Private title/);
    fetchJob.mock.mockImplementation(() => { throw new Error("timeout"); });
    const html = await render();
    assert.match(html, /id="root"/);
    assert.doesNotMatch(html, /og:title/);
});

test("rejects invalid IDs before making a request", async t => {
    const fetchJob = t.mock.method(globalThis, "fetch", () => {});
    assert.equal(await render("../company/jobs"), 404);
    assert.equal(await render([id, id]), 404);
    assert.equal(fetchJob.mock.callCount(), 0);
});
