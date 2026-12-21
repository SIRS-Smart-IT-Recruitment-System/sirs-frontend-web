import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { dayKey, groupMeetings, monthDays } = await vite.ssrLoadModule("/src/features/workflow/agendaDates.ts");

const { interviewInstant, interviewFields, interviewDateTime, interviewRange, vietnamDateKey } =
    await vite.ssrLoadModule("/src/features/workflow/interviewTime.ts");
const { default: InterviewTimes } = await vite.ssrLoadModule("/src/features/workflow/InterviewTimes.tsx");
const { formatInterviewTime } = await vite.ssrLoadModule("/src/features/candidate/interviews/candidateInterviewSchedule.ts");

const meeting = (day, hour, status = "SCHEDULED") => ({
    candidate_name: "Đặng Hải Âu", title: "Backend Engineer", round: "Phỏng vấn kỹ thuật",
    starts_at: new Date(Date.UTC(2026, 11, day, hour - 7)).toISOString(), status,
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

test("Vietnam midnight and noon round-trip through the API without relying on the browser timezone", () => {
    for (const [hour, expected] of [["00", "2026-12-21T17:00:00.000Z"], ["12", "2026-12-22T05:00:00.000Z"]]) {
        const instant = interviewInstant("2026-12-22", hour, "00");
        assert.equal(instant, expected);
        assert.deepEqual(interviewFields(instant), { day: "2026-12-22", hour, minute: "00" });
        assert.equal(interviewDateTime(instant), hour + ":00 · 22/12/2026");
    }
    assert.equal(interviewInstant("2026-12-22", "24", "00"), "");
    assert.equal(interviewInstant("2026-12-22", "00", "60"), "");
    assert.equal(interviewInstant("2026-02-29", "12", "00"), "");
    assert.equal(interviewInstant("2026-12-22", "", "00"), "");
});

test("an interview crossing midnight is grouped on its Vietnam start day and shows both dates", () => {
    const start = Date.parse("2026-12-31T16:45:00Z");
    const end = Date.parse("2026-12-31T17:18:00Z");
    assert.equal(vietnamDateKey(end), "2027-01-01");
    assert.equal(interviewRange(start, end), "23:45 31/12/2026 – 00:18 01/01/2027");
    assert.equal(formatInterviewTime({ startsAt: start, duration: 33 }), "23:45 – 00:18 (01/01/2027)");
    const rows = [start, end].map(time => ({ ...meeting(10, 1), starts_at: new Date(time).toISOString() }));
    assert.deepEqual([...groupMeetings(rows, "", "", "2026-12-31").keys()], ["2026-12-31", "2027-01-01"]);
});

test("rescheduling previews the 24-hour time and submits the corresponding instants", () => {
    const start = "2099-12-21T17:00:00.000Z", end = "2099-12-21T18:18:00.000Z";
    const markup = renderToStaticMarkup(createElement(InterviewTimes, { start, end }));
    assert.match(markup, /00:00 – 01:18 · 22\/12\/2099/);
    assert.match(markup, /1 giờ 18 phút/);
    assert.match(markup, /Giờ Việt Nam \(UTC\+7\)/);
    assert.equal(markup.includes('name="start" value="' + start + '"'), true);
    assert.equal(markup.includes('name="end" value="' + end + '"'), true);
    assert.doesNotMatch(markup, /datetime-local|type="time"/);
    assert.match(markup, /<option[^>]*>23<\/option>/);
    assert.match(markup, /<option[^>]*>59<\/option>/);
});
