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
const { matchSkills, skillSummary, submittedBetween, jobStats, validatePlans } = await vite.ssrLoadModule("/src/features/workflow/insights.ts");
const { canDecide, nextRoundIndex, remainingRounds, roundTimeline } = await vite.ssrLoadModule("/src/features/workflow/rounds.ts");

test("final decisions require a synchronized interview result and no active meetings", () => {
    const completed = { status: "COMPLETED" };
    assert.equal(canDecide("INTERVIEWED", [], [completed, { status: "CANCELLED" }]), true);
    for (const status of ["SCHEDULED", "DRAFT", "RESCHEDULED"]) {
        assert.equal(canDecide("INTERVIEWED", [], [completed, { status }]), false);
    }
    assert.equal(canDecide("INTERVIEWED", [], [{ ...completed, pending_transition: true }]), false);
    assert.equal(canDecide("INTERVIEWED", [], [{ ...completed, sync_error: "Conflict" }]), false);
    for (const status of ["INTERVIEW_SCHEDULED", "ACCEPTED", "REJECTED", "WITHDRAWN", "REVIEWING"]) {
        assert.equal(canDecide(status, [], [completed]), false);
    }
});

test("shortlisted applications only allow a direct decision for a process without interviews", () => {
    const steps = [{ kind: "CV" }, { kind: "OFFER" }];
    assert.equal(canDecide("SHORTLISTED", steps, []), true);
    assert.equal(canDecide("SHORTLISTED", [...steps, { kind: "INTERVIEW" }], []), false);
    assert.equal(canDecide("SHORTLISTED", [], []), false);
});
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

test("only the chosen report ID travels with the CV, including retries", async t => {
    const post = t.mock.method(api, "post", async () => { throw failed(422, "Báo cáo Git không còn khả dụng."); });
    const result = await submitApplication("job", { file, key: "existing" }, "old");
    assert.match(result.error, /không còn khả dụng/);
    post.mock.mockImplementation(async () => ({ data: { id: "ok" } }));
    await submitApplication("job", result.cv, "selected");
    await submitApplication("job", result.cv, "");
    const base = {jobId: "job", cvKey: "existing", confirmCv: true};
    assert.deepEqual(post.mock.calls.map(call => call.arguments[1]), [
        {...base, gitReportId: "old"}, {...base, gitReportId: "selected"}, base,
    ]);
});

test("matches only recorded languages, keeps score order and flags reports older than 90 days", async () => {
    const { reportChoices } = await vite.ssrLoadModule("/src/components/shared/jobs/job-detail/reportChoices.ts");
    const reports = [
        {id:"a", overallScore:90, analyzedAt:"2026-08-01", evaluatedRepositories:[]},
        {id:"b", overallScore:80, analyzedAt:"2026-12-10", evaluatedRepositories:[
            {primaryLanguage:"Java", languagesJson:'{"Java":100,"Kotlin":20}'},
            {primaryLanguage:"Java", languagesJson:'invalid'},
        ]},
    ];
    const options = reportChoices(reports, ["java", "Spring Boot", "Kotlin"], Date.parse("2026-12-15"));
    assert.deepEqual(options.map(row => row.report.id), ["a","b"]);
    assert.deepEqual(options[1].matches, ["Java","Kotlin"]);
    assert.deepEqual(options.map(row => row.stale), [true,false]);
});

test("skill coverage uses distinct exact names and distinguishes missing profiles from no matches", () => {
    const result = matchSkills([" Java ", "JAVA", "JavaScript", " C++ "], ["Java", "C#", "x"]);
    assert.deepEqual(result.matched, ["JAVA"]);
    assert.equal(skillSummary(result), "33% · 1/3 kỹ năng");
    assert.equal(matchSkills([], ["Go"]), undefined);
    assert.equal(matchSkills(["Go"], [" "]), undefined);
    assert.equal(skillSummary(matchSkills(["Java"], ["JavaScript"])), "0% · 0/1 kỹ năng");
});

test("only jobs with explicit skill sharing include the matches in the application", async t => {
    const post = t.mock.method(api, "post", async () => ({ data: { id: "ok" } }));
    await submitApplication("job", {file, key:"cv"}, "", ["Java"]);
    assert.deepEqual(post.mock.calls[0].arguments[1].sharedSkills, ["Java"]);
});

test("Vietnam day boundaries, distinct postings with the same title, and one outcome per application", () => {
    const rows = ["2026-12-14T16:59:59Z","2026-12-14T17:00:00Z","2026-12-15T16:59:59Z","2026-12-15T17:00:00Z"]
        .map((submitted_at,index) => ({ submitted_at, job_id:"1", title:"QA", status:index === 1 ? "ACCEPTED" : "REJECTED", interviewed:index === 1 }));
    const recent = submittedBetween(rows, "2026-12-15", "2026-12-15");
    const result = jobStats(recent,[{id:"2",title:"QA"}]);
    assert.equal(result.length,2);
    assert.deepEqual(result[0],{id:"1",title:"QA",count:2,accepted:1,interviewed:1,rejected:1,withdrawn:0});
    assert.equal(result[1].count,0);
});

test("planned rounds check past times, titles, existing slots, and internal conflicts", () => {
    const a = {round:"HR", location:"room", start:"2027-02-01T09:00Z", end:"2027-02-01T10:00Z"};
    const b = {...a, round:"Tech", start:a.end, end:"2027-02-01T11:00Z"};
    assert.equal(validatePlans([a,b],[],0),"");
    assert.match(validatePlans([a,{...b,round:" hr "}],[],0),/Tên vòng/);
    assert.match(validatePlans([a,{...b,start:a.start}],[],0),/trùng giờ/);
    assert.match(validatePlans([a],[{round:"test",starts_at:a.start,ends_at:a.end}],0),/trùng giờ/);
    assert.match(validatePlans([a],[],Date.parse(a.end)),/tương lai/);
});

test("a candidate with two completed rounds and another scheduled counts once", () => {
    const row = { id: "a", job_id: "1", title: "QA", status: "INTERVIEW_SCHEDULED" };
    const meetings = ["COMPLETED","COMPLETED","SCHEDULED"].map(status => ({ application_id: "a", status }));
    assert.equal(jobStats([row],[],meetings)[0].interviewed,1);
});

test("only enabled appointment rounds are available, cancellation frees a slot", () => {
    const steps = [{kind:"CV",name:"CV Screening"}, {kind:"INTERVIEW",name:"Test"},
        {kind:"INTERVIEW",name:"Technical"}, {kind:"OFFER",name:"Offer"}];
    assert.equal(remainingRounds([], []), null);
    assert.deepEqual(remainingRounds([steps[0],steps[3]], []), []);
    assert.deepEqual(remainingRounds(steps, [{round:" test ",status:"COMPLETED"},
        {round:"Technical",status:"CANCELLED"}]), ["Technical"]);
    assert.deepEqual(remainingRounds(steps, [{round:"Test",status:"DRAFT"},
        {round:"Technical",status:"RESCHEDULED"}]), []);
});

test("candidate timeline follows the posting, keeping old meetings and preferring rebooked slots", () => {
    const steps = ["Test","Technical","Fit"].map(name => ({kind:"INTERVIEW",name}));
    const rows = roundTimeline(steps, [
        {round:"Old name",status:"COMPLETED",starts_at:"2026-02-01"},
        {round:"Technical",status:"CANCELLED",starts_at:"2026-02-20"},
        {round:"technical",status:"SCHEDULED",starts_at:"2026-02-10"},
        {round:"Fit",status:"DRAFT",starts_at:"2026-02-22"},
    ]);
    assert.equal(nextRoundIndex(rows), 1);
    assert.deepEqual(rows.map(r => r.name), ["Test","Technical","Fit","Old name"]);
    assert.deepEqual(rows.map(r => r.meeting?.status), [undefined,"SCHEDULED",undefined,"COMPLETED"]);
});

test("a direct offer after CV screening does not count as an interview", () => {
    const [stats] = jobStats([{id:"a", job_id:"1", title:"QA", status:"ACCEPTED", interviewed:false}], []);
    assert.equal(stats.accepted, 1);
    assert.equal(stats.interviewed, 0);
});
