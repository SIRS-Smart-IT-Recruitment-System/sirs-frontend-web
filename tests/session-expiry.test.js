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
const { saveSession } = await vite.ssrLoadModule("/src/services/authService.ts");
const { default: api } = await vite.ssrLoadModule("/src/services/api.ts");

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

test("only a 401 for the active bearer token ends the session", async t => {
    t.after(installSessionExpiry());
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
    await fail(users, 401);
    assert.equal(localStorage.getItem("accessToken"), null);
    assert.equal(timers.size, 0);
});
