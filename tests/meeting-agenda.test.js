import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { dayKey, groupMeetings, monthDays } = await vite.ssrLoadModule("/src/features/workflow/agendaDates.ts");

const meeting = (day, hour, status = "SCHEDULED") => ({
    candidate_name: "Đặng Hải Âu", title: "Backend Engineer", round: "Phỏng vấn kỹ thuật",
    starts_at: new Date(2026, 11, day, hour).toISOString(), status,
});

test("agenda shows today and upcoming dates first, then history, without changing the source", () => {
    const rows = [meeting(18, 12), meeting(10, 9), meeting(15, 16), meeting(15, 8), meeting(14, 12), meeting(16, 0)];
    const days = groupMeetings(rows, "", "", "2026-12-15");
    assert.deepEqual([...days.keys()], ["2026-12-15", "2026-12-16", "2026-12-18", "2026-12-14", "2026-12-10"]);
    assert.deepEqual(days.get("2026-12-15"), [meeting(15, 8), meeting(15, 16)]);
    assert.equal(rows[0].starts_at, meeting(18, 12).starts_at);
});

test("agenda combines accent-insensitive search with the original status filter", () => {
    const rows = [meeting(15, 10), meeting(16, 9, "CANCELLED")];
    for (const query of [" dang hai au ", "BACKEND", "ky thuat"]) {
        assert.deepEqual([...groupMeetings(rows, query, "SCHEDULED", "2026-12-15").values()], [[rows[0]]]);
    }
    assert.equal(groupMeetings(rows, "frontend", "", "2026-12-15").size, 0);
});

test("calendar starts on Monday and includes leap days and the year boundary", () => {
    const february = monthDays(new Date(2024, 1, 10)).map(dayKey);
    assert.equal(february[0], "2024-01-29");
    assert.ok(february.includes("2024-02-29"));
    assert.equal(february.at(-1), "2024-03-03");
    assert.equal(dayKey(monthDays(new Date(2026, 11, 15)).at(-1)), "2027-01-03");
});
