import assert from "node:assert/strict";
import { after, test } from "node:test";
import { AxiosError } from "axios";
import { createServer } from "vite";

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { default: api } = await vite.ssrLoadModule("/src/services/api.ts");
const { submitApplication } = await vite.ssrLoadModule("/src/services/applicationService.ts");
const file = new File(["%PDF-1.5 fixture"], "cv.pdf", { type: "application/pdf" });
const failed = (status, message) => new AxiosError("request failed", undefined, undefined, undefined,
    { status, data: { message } });

test("a failed upload or a missing key never creates an application", async t => {
    const upload = t.mock.method(api, "postForm", async () => { throw failed(502, "proxy"); });
    const post = t.mock.method(api, "post", async () => ({}));
    const result = await submitApplication("job", { file });
    assert.match(result.error, /Chưa tải được CV/);
    assert.equal(result.cv.key, undefined);
    upload.mock.mockImplementation(async () => ({ data: {} }));
    assert.match((await submitApplication("job", result.cv)).error, /Chưa tải được CV/);
    assert.equal(post.mock.callCount(), 0);
});

test("retries only the submission after a gateway outage, using the same CV", async t => {
    const upload = t.mock.method(api, "postForm", async () => ({ data: { key: "cv-key" } }));
    const post = t.mock.method(api, "post", async () => { throw failed(502, "proxy"); });
    const result = await submitApplication("job", { file });
    assert.match(result.error, /chưa xác nhận được đơn/);
    assert.equal(post.mock.callCount(), 1);
    const [path, form] = upload.mock.calls[0].arguments;
    assert.equal(path, "/api/v1/candidates/profile/cv/submission");
    assert.equal(form.get("file"), file);
    post.mock.mockImplementation(async () => ({ data: { id: "saved" } }));
    assert.deepEqual(await submitApplication("job", result.cv), { id: "saved" });
    assert.equal(upload.mock.callCount(), 1);
    assert.equal(post.mock.callCount(), 2);
    for (const call of post.mock.calls) {
        assert.deepEqual(call.arguments, ["/api/v1/applications", { jobId: "job", cvKey: "cv-key", confirmCv: true }]);
    }
});

test("preserves a duplicate warning and never reports success without an id", async t => {
    const message = "Bạn đã ứng tuyển vị trí này.";
    const post = t.mock.method(api, "post", async () => { throw failed(409, message); });
    const cv = { file, key: "uploaded" };
    assert.equal((await submitApplication("job", cv)).error, message);
    post.mock.mockImplementation(async () => ({ data: {} }));
    assert.match((await submitApplication("job", cv)).error, /chưa xác nhận được đơn/);
});
