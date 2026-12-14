import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { createServer } from "vite";
import { AxiosError } from "axios";

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { installSessionExpiry } = await vite.ssrLoadModule("/src/services/sessionExpiry.ts");
const { login, saveSession } = await vite.ssrLoadModule("/src/services/authService.ts");
const { default: api, apiErrorMessage } = await vite.ssrLoadModule("/src/services/api.ts");
const { getCompanyAccess } = await vite.ssrLoadModule("/src/services/companyProfileService.ts");

class Storage {
    getItem(key) { return this[key] ?? null; }
    setItem(key, value) { this[key] = String(value); }
    removeItem(key) { delete this[key]; }
}

const start = 1800000000000;
let now, timers;
function account(seconds = 60) {
    const payload = Buffer.from(JSON.stringify({ exp: start / 1000 + seconds })).toString("base64url");
    return { accessToken: "test." + payload + ".test", role: "ADMIN" };
}

beforeEach(t => {
    now = start;
    timers = new Map();
    t.mock.method(Date, "now", () => now);
    globalThis.localStorage = new Storage();
    globalThis.sessionStorage = new Storage();
    globalThis.StorageEvent = class extends Event {
        constructor(type, fields) { super(type); Object.assign(this, fields); }
    };
    globalThis.document = new EventTarget();
    globalThis.window = Object.assign(new EventTarget(), {
        setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
        clearTimeout(fn) { timers.delete(fn); },
    });
});

test("expires an idle session and notifies route guards without a request", t => {
    t.after(installSessionExpiry());
    saveSession(account(), "admin@example.invalid");
    localStorage.setItem("rememberedEmail", "admin@example.invalid");
    sessionStorage.setItem("sirs.github.oauthState", "pending");
    let notified = false;
    window.addEventListener("storage", () => { notified = !localStorage.getItem("accessToken"); });
    assert.deepEqual([...timers.values()], [60000]);
    now += 60000;
    [...timers.keys()][0]();
    assert.equal(notified, true);
    assert.equal(localStorage.getItem("role"), null);
    assert.equal(localStorage.getItem("accountEmail"), null);
    assert.equal(localStorage.getItem("rememberedEmail"), "admin@example.invalid");
    assert.equal(sessionStorage.getItem("sirs.github.oauthState"), null);
    assert.equal(timers.size, 0);
});

test("clears expired sessions before initial render and on return from a suspended tab", t => {
    localStorage.setItem("accessToken", account(-1).accessToken);
    t.after(installSessionExpiry());
    assert.equal(localStorage.getItem("accessToken"), null);
    saveSession(account(), "admin@example.invalid");
    now += 90000;
    document.dispatchEvent(new Event("visibilitychange"));
    assert.equal(localStorage.getItem("accessToken"), null);
    assert.throws(() => saveSession(account(), "admin@example.invalid"));
});

test("reschedules for a new login and clears tab data on remote logout", t => {
    t.after(installSessionExpiry());
    saveSession(account(), "admin@example.invalid");
    const staleTimer = [...timers.keys()][0];
    const next = account(120).accessToken;
    localStorage.setItem("accessToken", next);
    const changed = () => window.dispatchEvent(new StorageEvent("storage", { key: "accessToken", storageArea: localStorage }));
    changed();
    assert.deepEqual([...timers.values()], [120000]);
    now += 60000;
    staleTimer();
    assert.equal(localStorage.getItem("accessToken"), next);
    sessionStorage.setItem("sirs.recruiter.live.candidates.v2", "data");
    localStorage.removeItem("accessToken");
    changed();
    assert.equal(timers.size, 0);
    assert.equal(sessionStorage.getItem("sirs.recruiter.live.candidates.v2"), null);
});

const identity = "/api/v1/auth/me";
const access = "/api/v1/company/profile/access";
const candidate = "/api/v1/candidates/profile";

function stubRequests(t, respond) {
    const original = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = original; });
    const paths = [];
    api.defaults.adapter = async config => {
        paths.push(config.url);
        const status = await respond(config);
        const result = { status, config, headers: {}, data: { role: "RECRUITER" } };
        if (status >= 400) throw new AxiosError("request failed", "ERR_BAD_REQUEST", config, null, result);
        return result;
    };
    return paths;
}

test("public errors, wrong password and stale responses cannot end a new session", async t => {
    t.after(installSessionExpiry());
    const checks = stubRequests(t, () => 401);
    const current = account();
    saveSession(current, "admin@example.invalid");
    const fail = (url, status, beforeResponse) => assert.rejects(api.get(url, {
        adapter: async config => {
            beforeResponse?.();
            throw new AxiosError("request failed", "ERR_BAD_REQUEST", config, null,
                { status, data: { error: "INVALID_TOKEN" } });
        },
    }), /request failed/);
    const users = "/api/v1/admin/users";
    await fail("/api/v1/auth/login", 401);
    await fail("/api/v1/company/profile/registration", 401);
    await fail("/api/v1/auth/password/change", 401);
    await fail(users, 403);
    await fail(users, 502);
    assert.equal(localStorage.getItem("accessToken"), current.accessToken);
    await fail(users, 401, () => saveSession(account(120), "new@example.invalid"));
    assert.equal(localStorage.getItem("accessToken"), account(120).accessToken);
    assert.deepEqual(checks, []);
    await fail(users, 401);
    assert.deepEqual(checks, [identity]);
    assert.equal(localStorage.getItem("accessToken"), null);
    assert.equal(timers.size, 0);
});

for (const path of [access, candidate]) {
    test(`a transient 401 on ${path} verifies once and retries only the failed read`, async t => {
        t.after(installSessionExpiry());
        const current = account();
        saveSession(current, "user@example.invalid");
        const paths = stubRequests(t, config => {
            assert.equal(config.headers.Authorization, "Bearer " + current.accessToken);
            return paths.length === 1 ? 401 : 200;
        });
        assert.equal((await api.get(path)).status, 200);
        assert.deepEqual(paths, [path, identity, path]);
        assert.equal(localStorage.getItem("accessToken"), current.accessToken);
    });
}

test("concurrent failures share a check, persistent 401s stop and writes are never replayed", async t => {
    t.after(installSessionExpiry());
    const current = account();
    saveSession(current, "user@example.invalid");
    const paths = stubRequests(t, config => config.url === identity ? 200 : 401);
    await Promise.all([assert.rejects(api.get(access)), assert.rejects(api.post("/api/v1/interviews"))]);
    assert.deepEqual(paths, [access, "/api/v1/interviews", identity, access]);
    assert.equal(localStorage.getItem("accessToken"), current.accessToken);
    assert.deepEqual([...timers.values()], [60000]);
});

test("unavailable Auth Service or a delayed rejection of a previous token cannot log out the user", async t => {
    t.after(installSessionExpiry());
    saveSession(account(), "user@example.invalid");
    let replace = false;
    const paths = stubRequests(t, config => {
        if (config.url !== identity) return 401;
        if (!replace) return 502;
        saveSession(account(120), "new@example.invalid");
        return 401;
    });
    await assert.rejects(api.get(access), error => error.response?.status === 401 && error.config.url === access);
    assert.equal(localStorage.getItem("accessToken"), account().accessToken);
    replace = true;
    await assert.rejects(api.get(access));
    assert.deepEqual(paths, [access, identity, access, identity]);
    assert.equal(localStorage.getItem("accessToken"), account(120).accessToken);
});

test("recruiter can retry company access after a gateway outage without signing in again", async t => {
    t.after(installSessionExpiry());
    const original = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = original; });
    const current = { ...account(), role: "RECRUITER" };
    let reads = 0;
    api.defaults.adapter = async config => {
        if (config.url === "/api/v1/auth/login") {
            assert.equal(config.headers.Authorization, undefined);
            return { status: 200, headers: {}, data: current };
        }
        assert.equal(config.url, access);
        assert.equal(config.headers.Authorization, "Bearer " + current.accessToken);
        if (++reads === 1) throw new AxiosError("gateway", undefined, config, null, { status: 502 });
        return { status: 200, headers: {}, data: { verificationStatus: "VERIFIED" } };
    };
    const email = "recruiter@example.invalid";
    saveSession(await login({ email, password: "fixture" }), email);
    await assert.rejects(getCompanyAccess(), error => apiErrorMessage(error, "retry") === "retry");
    assert.equal(localStorage.getItem("accessToken"), current.accessToken);
    assert.equal((await getCompanyAccess()).verificationStatus, "VERIFIED");
    assert.equal(reads, 2);
});
