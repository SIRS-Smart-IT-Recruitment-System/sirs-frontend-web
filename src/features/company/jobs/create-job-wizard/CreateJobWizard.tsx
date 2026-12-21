import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import {
    ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarClock, Check, ChevronDown, Circle,
    ClipboardCheck, Cloud, Code2, Database, Eye, Gift, Globe2, HeartPulse, Laptop,
    ListChecks, LockKeyhole, MapPin, Minus, Monitor, Plus, RadioTower, Save, Send,
    Server, ShieldCheck, Smartphone, Sparkles, Wallet, X,
} from "lucide-react";
import { generatePath, Link } from "react-router-dom";

import JobCard from "../../../candidate/jobs/job-card/JobCard";
import FacebookJobShare from "../facebook-job-share/FacebookJobShare";
import { ROUTES } from "../../../../routers/routePaths";
import { useRows } from "../../../workflow/workflow";
import { SocialSelection, type Connection } from "../../../workflow/Integrations";
import api, { apiErrorMessage } from "../../../../services/api";
import { getCompanyProfile } from "../../../../services/companyProfileService";
import { formatJobSalary, jobService } from "../../../../services/jobService";
import type { JobPreview } from "../../../../types/jobTypes";
import "./CreateJobWizard.css";

const specialties = [
    { label: "Backend", icon: Server, scope: "Xây dựng API, tối ưu truy vấn và duy trì độ tin cậy của hệ thống.", skills: ["Java", "Spring Boot", "Node.js", "PostgreSQL", "Redis", "REST API"] },
    { label: "Frontend", icon: Code2, scope: "Phát triển giao diện responsive, tối ưu hiệu năng và khả năng truy cập.", skills: ["React", "TypeScript", "Vue.js", "Next.js", "CSS", "Playwright"] },
    { label: "Mobile", icon: Smartphone, scope: "Xây dựng tính năng mobile, theo dõi crash và tối ưu trải nghiệm trên thiết bị thật.", skills: ["Flutter", "React Native", "Swift", "Kotlin", "Dart", "Firebase"] },
    { label: "DevOps/Cloud", icon: Cloud, scope: "Tự động hóa CI/CD, vận hành hạ tầng và cải thiện khả năng quan sát hệ thống.", skills: ["Docker", "Kubernetes", "AWS", "GCP", "Terraform", "GitHub Actions"] },
    { label: "AI/Data", icon: Database, scope: "Xây dựng luồng dữ liệu và đánh giá chất lượng mô hình hoặc dữ liệu đầu ra.", skills: ["Python", "SQL", "PyTorch", "Spark", "Airflow", "BigQuery"] },
    { label: "QA/Tester", icon: ShieldCheck, scope: "Thiết kế kịch bản kiểm thử, tự động hóa hồi quy và theo dõi chất lượng bản phát hành.", skills: ["Playwright", "Selenium", "Postman", "JMeter", "Cypress", "SQL"] },
] as const;

const levels = [
    ["Intern", "Đang học"], ["Fresher", "0–1 năm"], ["Junior", "1–2 năm"],
    ["Middle", "2–4 năm"], ["Senior", "4–7 năm"], ["Lead", "7+ năm"],
] as const;

const workModes = [
    { value: "ONSITE", label: "Onsite", icon: BriefcaseBusiness },
    { value: "HYBRID", label: "Hybrid", icon: Laptop },
    { value: "REMOTE", label: "Remote", icon: Globe2 },
] as const;

const cities = [
    "Hà Nội", "TP. Hồ Chí Minh", "Bắc Ninh", "Cần Thơ", "Đà Nẵng",
    "Đồng Nai", "Hải Phòng", "Huế", "Quảng Ninh",
];

const provinces = [
    "An Giang", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Tháp",
    "Gia Lai", "Hà Tĩnh", "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lâm Đồng",
    "Lạng Sơn", "Lào Cai", "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi",
    "Quảng Trị", "Sơn La", "Tây Ninh", "Thái Nguyên", "Thanh Hóa",
    "Tuyên Quang", "Vĩnh Long",
];

const perks = [
    { label: "MacBook Pro", icon: Laptop },
    { label: "Bảo hiểm sức khỏe cao cấp", icon: HeartPulse },
    { label: "Thưởng tháng 13+", icon: Gift },
    { label: "Phụ cấp chứng chỉ AWS/GCP", icon: BadgeCheck },
    { label: "WFH linh hoạt", icon: Monitor },
    { label: "Ngân sách học tập", icon: BriefcaseBusiness },
];

const pipelineDefaults = ["CV Screening", "Technical Test", "Tech Interview", "Culture Fit", "Offer"];

const steps = [
    { title: "Vai trò & cấp bậc", description: "Xác định vị trí, cấp bậc và nơi làm việc.", icon: BriefcaseBusiness },
    { title: "Kỹ thuật & tech stack", description: "Nêu rõ công nghệ, kinh nghiệm và trách nhiệm của vị trí.", icon: Code2 },
    { title: "Đãi ngộ & phỏng vấn", description: "Cho ứng viên biết về thu nhập, phúc lợi và các vòng tuyển chọn.", icon: Wallet },
    { title: "Kiểm duyệt & xuất bản", description: "Kiểm tra thông tin và chọn cách đưa tin đến ứng viên.", icon: ClipboardCheck },
];

const publishModes = [
    { value: "PUBLIC", label: "Công khai ngay", description: "Hiển thị cho ứng viên sau khi đăng.", icon: RadioTower },
    { value: "SCHEDULED", label: "Lên lịch đăng", description: "Công khai tin vào thời điểm bạn chọn.", icon: CalendarClock },
    { value: "INTERNAL", label: "Lưu nội bộ", description: "Chỉ doanh nghiệp xem được tin này.", icon: LockKeyhole },
] as const;

const publishLabels = {
    PUBLIC: { action: "Đăng tin tuyển dụng", result: "Đã đăng tin tuyển dụng" },
    SCHEDULED: { action: "Xác nhận lịch đăng", result: "Đã lên lịch đăng tin" },
    INTERNAL: { action: "Lưu tin nội bộ", result: "Đã lưu tin nội bộ" },
};

const referenceRate = 25_000;
const scheduleZone = "Asia/Ho_Chi_Minh";
const numberFormat = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const postDateFormat = new Intl.DateTimeFormat("vi-VN", { timeZone: scheduleZone });
const scheduleFormat = new Intl.DateTimeFormat("vi-VN", {
    timeZone: scheduleZone, dateStyle: "medium", timeStyle: "short",
});

interface PipelineRound {
    name: string;
    enabled: boolean;
}

export interface JobPostingPayload {
    title: string;
    specialty: typeof specialties[number]["label"] | "";
    level: typeof levels[number][0] | "";
    workMode: typeof workModes[number]["value"] | "";
    location: string;
    mustHave: string[];
    niceToHave: string[];
    minExperience: number;
    description: string;
    salaryCurrency: "VND" | "USD";
    salaryMin: number | null;
    salaryMax: number | null;
    salaryNegotiable: boolean;
    benefits: string[];
    pipeline: PipelineRound[];
    publishMode: typeof publishModes[number]["value"];
    scheduledAt: string;
}

const initialPosting: JobPostingPayload = {
    title: "", specialty: "", level: "", workMode: "", location: "",
    mustHave: [], niceToHave: [], minExperience: 0, description: "",
    salaryCurrency: "VND", salaryMin: null, salaryMax: null, salaryNegotiable: false,
    benefits: [], pipeline: pipelineDefaults.map((name) => ({ name, enabled: true })),
    publishMode: "PUBLIC", scheduledAt: "",
};

interface Draft {
    posting: JobPostingPayload;
    step: number;
    unlocked: number;
}

function loadDraft(key: string | null): Draft {
    const initial = { posting: initialPosting, step: 0, unlocked: 0 };
    try {
        const saved = key && localStorage.getItem(key);
        if (!saved) return initial;
        const draft = JSON.parse(saved) as Draft;
        if (Number.isInteger(draft.step) && Number.isInteger(draft.unlocked)
            && draft.step >= 0 && draft.step <= draft.unlocked && draft.unlocked < steps.length
            && draft.posting && Array.isArray(draft.posting.pipeline)) return draft;
    } catch {
        // A draft can be unavailable if browser storage is disabled.
    }
    return initial;
}

function isSalaryValid(posting: JobPostingPayload) {
    const { salaryMin, salaryMax, salaryNegotiable } = posting;
    return salaryNegotiable || (
        salaryMin !== null && salaryMax !== null && salaryMin > 0 && salaryMax >= salaryMin
        && Number.isSafeInteger(salaryMin) && Number.isSafeInteger(salaryMax)
    );
}

function scheduleDate(value: string) {
    return new Date(value ? value + "+07:00" : NaN);
}

function isUpcoming(date: Date) {
    return date.getTime() > Date.now();
}

function getChecks(posting: JobPostingPayload) {
    return [
        { label: "Chức danh công việc", id: "wizard-title", stage: 0, points: 8, valid: Boolean(posting.title.trim()) },
        { label: "Nhóm chuyên môn", id: "wizard-specialty", stage: 0, points: 8, valid: Boolean(posting.specialty) },
        { label: "Cấp bậc", id: "wizard-level", stage: 0, points: 8, valid: Boolean(posting.level) },
        { label: "Hình thức làm việc", id: "wizard-work-mode", stage: 0, points: 8, valid: Boolean(posting.workMode) },
        { label: "Địa điểm làm việc", id: "wizard-location", stage: 0, points: 8, valid: Boolean(posting.location.trim()) },
        { label: "Kỹ năng bắt buộc", id: "wizard-must-have", stage: 1, points: 12, valid: posting.mustHave.length > 0 },
        { label: "Kỹ năng ưu tiên", id: "wizard-nice-to-have", stage: 1, points: 5, valid: posting.niceToHave.length > 0, optional: true },
        { label: "Mô tả công việc", id: "wizard-description", stage: 1, points: 18, valid: Boolean(posting.description.trim()) },
        { label: "Khoảng lương hoặc thỏa thuận", id: "wizard-salary", stage: 2, points: 10, valid: isSalaryValid(posting) },
        { label: "Phúc lợi", id: "wizard-benefits", stage: 2, points: 5, valid: posting.benefits.length > 0, optional: true },
        { label: "Ít nhất một vòng phỏng vấn", id: "wizard-pipeline", stage: 2, points: 10, valid: posting.pipeline.some((round) => round.enabled) },
    ];
}

function sameLabel(left: string, right: string) {
    return left.toLocaleLowerCase("vi") === right.toLocaleLowerCase("vi");
}

function requiredLabel(label: string) {
    return <>{label} <span className="wizard-required" aria-hidden="true">*</span></>;
}

function FieldGroup({ id, label, children, invalid }: {
    id: string; label: ReactNode; children: ReactNode; invalid?: boolean;
}) {
    return (
        <fieldset id={id} tabIndex={-1} aria-invalid={invalid || undefined} className="wizard-field">
            <legend>{label}</legend>
            {children}
        </fieldset>
    );
}

function SkillField({ id, label, skills, otherSkills, suggestions, onChange, required, invalid }: {
    id: string; label: string; skills: string[]; otherSkills: string[];
    suggestions: readonly string[]; onChange: (skills: string[]) => void;
    required?: boolean; invalid?: boolean;
}) {
    const [entry, setEntry] = useState("");
    const [feedback, setFeedback] = useState("");

    function addSkill(raw: string) {
        const skill = raw.trim();
        if (!skill) return;
        if (skills.some((item) => sameLabel(item, skill))) {
            setFeedback(`“${skill}” đã có trong danh sách.`);
            return;
        }
        if (otherSkills.some((item) => sameLabel(item, skill))) {
            setFeedback(`“${skill}” đã có trong nhóm kỹ năng còn lại.`);
            return;
        }
        onChange([...skills, skill]);
        setEntry("");
        setFeedback("");
    }

    function handleKey(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        addSkill(entry);
    }

    return (
        <div className="wizard-field">
            <label htmlFor={id}>{required ? requiredLabel(label) : label}</label>
            <div className="wizard-tag-input" data-invalid={invalid || undefined}>
                {skills.map((skill) => (
                    <span key={skill} className="wizard-skill">
                        {skill}
                        <button type="button" aria-label={`Xóa kỹ năng ${skill}`} onClick={() => {
                            onChange(skills.filter((item) => item !== skill));
                            setFeedback("");
                        }}><X size={14} /></button>
                    </span>
                ))}
                <input id={id} value={entry} maxLength={80} placeholder="Nhập kỹ năng rồi nhấn Enter"
                    aria-invalid={invalid || undefined} aria-describedby={feedback ? id + "-feedback" : undefined}
                    onChange={(event) => { setEntry(event.target.value); setFeedback(""); }} onKeyDown={handleKey} />
                {entry.trim() && <button className="wizard-add-skill" type="button" aria-label="Thêm kỹ năng" onClick={() => addSkill(entry)}><Plus size={16} /></button>}
            </div>
            {feedback && <p id={id + "-feedback"} className="wizard-hint" role="status">{feedback}</p>}
            <div className="wizard-suggestions" aria-label={`Gợi ý ${label.toLocaleLowerCase("vi")}`}>
                {suggestions.filter((skill) => ![...skills, ...otherSkills].some((item) => sameLabel(item, skill))).map((skill) => (
                    <button type="button" key={skill} className="wizard-chip" onClick={() => addSkill(skill)}><Plus size={13} />{skill}</button>
                ))}
            </div>
        </div>
    );
}

function PipelineBuilder({ rounds, onChange, invalid }: {
    rounds: PipelineRound[]; onChange: (value: PipelineRound[]) => void; invalid: boolean;
}) {
    const [name, setName] = useState("");
    const [feedback, setFeedback] = useState("");
    const roundNameInput = useRef<HTMLInputElement>(null);

    function addRound() {
        const value = name.trim();
        if (!value) return;
        if (rounds.some((round) => sameLabel(round.name, value))) {
            setFeedback("Vòng phỏng vấn này đã có trong quy trình.");
            return;
        }
        const offer = rounds.findIndex((round) => sameLabel(round.name, "Offer"));
        const added = { name: value, enabled: true };
        onChange(offer < 0 ? [...rounds, added] : [...rounds.slice(0, offer), added, ...rounds.slice(offer)]);
        setName("");
        setFeedback("");
    }

    function removeRound(round: PipelineRound, button: HTMLButtonElement) {
        const row = button.closest("li");
        const adjacentRow = row?.nextElementSibling ?? row?.previousElementSibling;
        const nextControl = adjacentRow?.querySelector<HTMLInputElement>("input") ?? roundNameInput.current;
        onChange(rounds.filter((item) => item !== round));
        nextControl?.focus({ preventScroll: true });
    }

    let position = 0;
    return (
        <FieldGroup id="wizard-pipeline" label={requiredLabel("Quy trình phỏng vấn")} invalid={invalid}>
            <p className="wizard-hint">
                {rounds.length > 0 ? "Ứng viên sẽ theo dõi các vòng đã chọn. CV Screening và Offer là mốc xét duyệt, các vòng còn lại dùng để xếp lịch." : "Thêm một vòng phỏng vấn để tiếp tục."}
            </p>
            {rounds.length > 0 && (
                <ol className="wizard-pipeline">
                    {rounds.map((round) => (
                        <li key={round.name} data-enabled={round.enabled}>
                            <span className="wizard-round-number" aria-hidden="true">{round.enabled ? ++position : "—"}</span>
                            <label className="wizard-switch-row">
                                <span>{round.name}</span>
                                <input type="checkbox" checked={round.enabled} onChange={() => onChange(rounds.map((item) => item === round ? { ...item, enabled: !item.enabled } : item))} />
                                <span className="wizard-switch" aria-hidden="true" />
                            </label>
                            <button type="button" className="wizard-remove-round" aria-label={`Xóa vòng ${round.name}`}
                                onClick={(event) => removeRound(round, event.currentTarget)}>
                                <Minus size={17} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ol>
            )}
            <div className="wizard-inline-input">
                <input ref={roundNameInput} className="wizard-input" aria-label="Tên vòng tùy chỉnh" placeholder="Tên vòng tùy chỉnh" maxLength={100} value={name}
                    onChange={(event) => { setName(event.target.value); setFeedback(""); }}
                    onKeyDown={(event) => {
                        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                        event.preventDefault();
                        addRound();
                    }} />
                <button className="wizard-button wizard-button--secondary" type="button" onClick={addRound} disabled={!name.trim()}><Plus size={17} />Thêm vòng</button>
            </div>
            {feedback && <p className="wizard-hint" role="status">{feedback}</p>}
        </FieldGroup>
    );
}

function CreateJobWizard() {
    const [draftKey] = useState(() => {
        const account = localStorage.getItem("accountEmail") || localStorage.getItem("accountPhone");
        return account ? `sirs:job-wizard:v1:${account.toLowerCase()}` : null;
    });
    const [draft, setDraft] = useState(() => loadDraft(draftKey));
    const { posting, step, unlocked } = draft;
    const [today] = useState(() => postDateFormat.format(new Date()));
    const [company, setCompany] = useState("Doanh nghiệp");
    const [savedJob, setSavedJob] = useState<JobPreview>();
    const [savedNotice, setSavedNotice] = useState("");
    const [error, setError] = useState("");
    const [invalidFields, setInvalidFields] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const catalog = useRows<{name: string}>("admin/skills");
    const [connections, setConnections] = useState<Connection[]>([]);
    const [distribution, setDistribution] = useState("");
    const submitting = useRef(false);
    const stepHeading = useRef<HTMLHeadingElement>(null);
    const errorAlert = useRef<HTMLParagraphElement>(null);
    const previousStep = useRef(step);
    const checks = getChecks(posting);
    const missing = checks.filter((check) => !check.valid && !check.optional);
    const score = checks.reduce((total, check) => total + (check.valid ? check.points : 0), 0);
    const scoreLabel = score >= 90 ? "Chuẩn IT" : score >= 60 ? "Khá tốt" : "Cần bổ sung";
    const activeRounds = posting.pipeline.filter((round) => round.enabled).map((round) => round.name);
    const schedule = scheduleDate(posting.scheduledAt);
    const reviewChecks = posting.publishMode === "SCHEDULED"
        ? [...checks, { label: "Thời điểm đăng", id: "wizard-schedule", stage: 3, valid: isUpcoming(schedule), optional: false }]
        : checks;
    const salary = formatJobSalary({
        salaryCurrency: posting.salaryCurrency,
        salaryMin: posting.salaryMin ?? undefined,
        salaryMax: posting.salaryMax ?? undefined,
        isSalaryNegotiable: posting.salaryNegotiable,
    });
    const rangeCurrency = posting.salaryCurrency === "VND" ? "USD" : "VNĐ";
    const conversionFactor = posting.salaryCurrency === "VND" ? 1 / referenceRate : referenceRate;
    const summaries = [
        [posting.title.trim(), posting.level, workModes.find((mode) => mode.value === posting.workMode)?.label].filter(Boolean).join(" · "),
        [...posting.mustHave, ...posting.niceToHave].slice(0, 3).join(" · "),
        [isSalaryValid(posting) && salary, activeRounds.length > 0 && `${activeRounds.length} vòng phỏng vấn`].filter(Boolean).join(" · "),
        publishModes.find((mode) => mode.value === posting.publishMode)?.label,
    ];
    const preview: JobPreview = {
        id: "", title: posting.title.trim() || "Chức danh công việc", company,
        initials: company.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase(),
        location: posting.location.trim(), salary, salaryCurrency: posting.salaryCurrency,
        salaryAmountMin: posting.salaryMin ?? undefined, salaryAmountMax: posting.salaryMax ?? undefined,
        salaryMin: posting.salaryCurrency === "VND" ? (posting.salaryMin ?? 0) / 1_000_000 : 0,
        salaryMax: posting.salaryCurrency === "VND" ? (posting.salaryMax ?? 0) / 1_000_000 : 0,
        level: posting.level, workType: workModes.find((mode) => mode.value === posting.workMode)?.label || "",
        category: posting.specialty, technologies: posting.mustHave, niceToHaveSkills: posting.niceToHave,
        interviewRounds: activeRounds,
        postedAt: posting.publishMode === "SCHEDULED" && Number.isFinite(schedule.getTime()) ? postDateFormat.format(schedule) : today,
        deadline: "", description: posting.description,
        requirements: [], benefits: posting.benefits, status: "Đang mở",
    };

    useEffect(() => {
        const controller = new AbortController();
        void getCompanyProfile(controller.signal).then((profile) => {
            const name = profile?.companyName?.trim();
            if (name && !controller.signal.aborted) setCompany(name);
        }).catch(() => { /* The verified company name is attached by the posting API. */ });
        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (previousStep.current === step && !savedJob) return;
        previousStep.current = step;
        stepHeading.current?.focus({ preventScroll: true });
        stepHeading.current?.scrollIntoView({ block: "nearest" });
    }, [step, savedJob]);

    useEffect(() => {
        if (error) errorAlert.current?.focus();
    }, [error]);

    function update<K extends keyof JobPostingPayload>(key: K, value: JobPostingPayload[K]) {
        setDraft((current) => ({ ...current, posting: { ...current.posting, [key]: value } }));
        setError("");
        setInvalidFields([]);
        setSavedNotice("");
    }

    function navigateStep(next: number) {
        setDraft((current) => ({ ...current, step: next, unlocked: Math.max(current.unlocked, next) }));
        setError("");
        setInvalidFields([]);
    }

    function goToCheck(check: { stage: number; id: string }) {
        if (check.stage !== step) navigateStep(check.stage);
        requestAnimationFrame(() => document.getElementById(check.id)?.focus());
    }

    function saveDraft() {
        setError("");
        try {
            if (!draftKey) throw new Error();
            localStorage.setItem(draftKey, JSON.stringify(draft));
            setSavedNotice("Đã lưu nháp trên thiết bị này.");
        } catch {
            setSavedNotice("");
            setError("Không lưu được bản nháp trên thiết bị này.");
        }
    }

    function fillTemplate() {
        const specialty = specialties.find((item) => item.label === posting.specialty);
        if (!specialty) return;
        const experience = posting.minExperience >= 10 ? "10+ năm" : `${posting.minExperience} năm`;
        const stack = posting.mustHave.length ? posting.mustHave : specialty.skills.slice(0, 3);
        const template = [
            "Trách nhiệm",
            `• ${specialty.scope}`,
            "• Phối hợp với nhóm sản phẩm và kỹ thuật để triển khai, kiểm thử và cải tiến tính năng.",
            "",
            "Yêu cầu kỹ thuật",
            `• ${posting.minExperience ? `Có ít nhất ${experience} kinh nghiệm ` : "Có kiến thức nền tảng " }về ${specialty.label}.`,
            `• Có khả năng làm việc với ${stack.join(", ")}.`,
            "• Biết sử dụng Git và có thể trao đổi rõ ràng trong quá trình review.",
        ].join("\n");
        const description = posting.description.trim();
        if (!description.includes(template)) update("description", [description, template].filter(Boolean).join("\n\n"));
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitting.current) return;
        const relevant = step === steps.length - 1 ? missing : missing.filter((check) => check.stage === step);
        if (relevant.length) {
            if (relevant[0].stage !== step) navigateStep(relevant[0].stage);
            setInvalidFields(relevant.map((check) => check.id));
            setError(`Vui lòng hoàn tất các mục sau: ${relevant.map((check) => check.label.toLocaleLowerCase("vi")).join(", ")}.`);
            return;
        }
        if (step < steps.length - 1) {
            navigateStep(step + 1);
            return;
        }
        if (posting.publishMode === "SCHEDULED" && !isUpcoming(schedule)) {
            setInvalidFields(["wizard-schedule"]);
            setError("Chọn thời điểm đăng trong tương lai theo giờ Việt Nam.");
            return;
        }

        submitting.current = true;
        setSaving(true);
        setSavedNotice("");
        setError("");
        try {
            const job = await jobService.createWizardJob({
                ...posting,
                scheduledAt: posting.publishMode === "SCHEDULED" ? schedule.toISOString() : "",
            });
            if (posting.publishMode !== "INTERNAL" && connections.length) {
                try {
                    await api.post("/api/v1/social/jobs/" + job.id, { connections });
                    setDistribution("Đã lên lịch gửi tin đến Facebook. Theo dõi kết quả trong Quản lý tin tuyển dụng.");
                } catch { setDistribution("Tin đã lưu trên SIRS. Chưa xác nhận được yêu cầu đăng lên Facebook."); }
            }
            setSavedJob(job);
            try {
                if (draftKey) localStorage.removeItem(draftKey);
            } catch {
                // A browser storage failure must not invalidate the submitted job.
            }
        } catch (cause) {
            setError(apiErrorMessage(cause, "Không nhận được xác nhận lưu tin. Hãy kiểm tra danh sách tuyển dụng trước khi thử lại."));
        } finally {
            submitting.current = false;
            setSaving(false);
        }
    }

    const invalid = (field: string) => invalidFields.includes(field);
    const publicJob = posting.publishMode === "PUBLIC" && savedJob?.status === "Đang mở" ? savedJob : undefined;

    return (
        <div className="wizard-page">
            <header className="wizard-page-header">
                <Link className="wizard-back-link" to={ROUTES.RECRUITER.JOBS}><ArrowLeft size={16} />Quản lý tuyển dụng</Link>
                <h1>Đăng tin <em>tuyển dụng IT</em></h1>
                <p>Soạn tin, xem trước và chọn thời điểm đăng.</p>
            </header>

            {savedJob ? (
                <section className="wizard-success" aria-labelledby="wizard-success-title">
                    <span className="wizard-success-icon"><Check size={32} /></span>
                    <h2 id="wizard-success-title" ref={stepHeading} tabIndex={-1}>{publishLabels[posting.publishMode].result}</h2>
                    <p>{savedJob.title}</p>
                    {posting.publishMode === "SCHEDULED" && <p>Tin sẽ công khai lúc {scheduleFormat.format(schedule)} (giờ Việt Nam).</p>}
                    <dl className="wizard-job-code"><dt>Mã tin đăng</dt><dd>{savedJob.id}</dd></dl>
                    {distribution && <p role="status">{distribution}</p>}
                    {publicJob && <div className="wizard-success-share"><FacebookJobShare job={publicJob} /></div>}
                    <div className="wizard-success-actions">
                        <Link className="wizard-button wizard-button--secondary" to={ROUTES.RECRUITER.JOBS}>Về danh sách tin</Link>
                        {distribution && <p role="status">{distribution}</p>}
                    {publicJob && (
                            <Link className="wizard-button wizard-button--primary" to={generatePath(ROUTES.PUBLIC_JOB_DETAIL, { id: publicJob.id })}>Xem tin công khai<ArrowRight size={18} /></Link>
                        )}
                    </div>
                </section>
            ) : (
                <div className="wizard-layout">
                    <aside className="wizard-sidebar">
                        <section className="wizard-quality" aria-labelledby="wizard-quality-title">
                            <h2 id="wizard-quality-title"><BadgeCheck size={18} />Chất lượng tin đăng</h2>
                            <div className="wizard-quality-body">
                                <div className="wizard-score" role="progressbar" aria-label="Chất lượng tin đăng" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
                                    <svg viewBox="0 0 88 88" aria-hidden="true">
                                        <circle cx="44" cy="44" r="37" />
                                        <circle className="wizard-score-fill" cx="44" cy="44" r="37" pathLength="100" strokeDasharray={`${score} 100`} data-complete={score >= 90} />
                                    </svg>
                                    <strong>{score}<small>%</small></strong>
                                </div>
                                <div className="wizard-quality-copy">
                                    <span className="wizard-score-badge" data-quality={score >= 90 ? "complete" : score >= 60 ? "good" : "incomplete"}>{scoreLabel}</span>
                                    <p>Điểm tăng khi bạn bổ sung thông tin cho ứng viên.</p>
                                </div>
                            </div>
                        </section>

                        <nav className="wizard-stepper" aria-label="Các bước đăng tin">
                            <ol>
                                {steps.map(({ title, icon: Icon }, index) => {
                                    const completed = index < unlocked && !missing.some((check) => check.stage === index);
                                    const state = index === step ? "active" : completed ? "complete" : index <= unlocked ? "available" : "locked";
                                    const stateLabel = { active: "Đang chọn", complete: "Đã xong", available: "Cần bổ sung", locked: "Chưa mở" }[state];
                                    return (
                                        <li key={title} data-state={state}>
                                            <button type="button" aria-current={index === step ? "step" : undefined} disabled={index > unlocked || saving}
                                                onClick={() => navigateStep(index)} aria-describedby={`wizard-step-summary-${index}`} aria-label={`Bước ${index + 1}: ${title}, ${stateLabel}`}>
                                                <span className="wizard-step-icon">{completed && index !== step ? <Check size={18} /> : <Icon size={18} />}</span>
                                                <span className="wizard-step-info">
                                                    <strong>{title}</strong>
                                                    <span id={`wizard-step-summary-${index}`} title={summaries[index]}>{summaries[index] || "Chưa có thông tin"}</span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>
                    </aside>

                    <form className="wizard-card" noValidate onSubmit={submit} aria-labelledby="wizard-step-title" aria-busy={saving}>
                        <header className="wizard-card-header">
                            <div>
                                <h2 id="wizard-step-title" ref={stepHeading} tabIndex={-1}>{steps[step].title}</h2>
                                <p>{steps[step].description}</p>
                            </div>
                            <button type="button" className="wizard-button wizard-button--secondary" onClick={saveDraft} disabled={saving}><Save size={17} />Lưu nháp</button>
                        </header>

                        <fieldset className="wizard-card-content" disabled={saving}>
                            <div className="wizard-step-content" key={step}>
                                {step === 0 && (
                                    <>
                                        <div className="wizard-field">
                                            <label htmlFor="wizard-title">{requiredLabel("Chức danh công việc")}</label>
                                            <input className="wizard-input" id="wizard-title" required maxLength={255} aria-invalid={invalid("wizard-title") || undefined}
                                                value={posting.title} placeholder="VD: Senior Backend Engineer" onChange={(event) => update("title", event.target.value)} />
                                        </div>

                                        <FieldGroup id="wizard-specialty" label={requiredLabel("Nhóm chuyên môn")} invalid={invalid("wizard-specialty")}>
                                            <div className="wizard-choice-grid">
                                                {specialties.map(({ label, icon: Icon }) => (
                                                    <label className="wizard-choice" key={label}>
                                                        <input type="radio" name="specialty" checked={posting.specialty === label} onChange={() => update("specialty", label)} />
                                                        <Icon size={18} /><span>{label.split("/").map((part, index) => (
                                                            <span key={part}>{index > 0 && <>/<wbr /></>}{part}</span>
                                                        ))}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </FieldGroup>

                                        <FieldGroup id="wizard-level" label={requiredLabel("Cấp bậc")} invalid={invalid("wizard-level")}>
                                            <div className="wizard-level-grid">
                                                {levels.map(([label, detail]) => (
                                                    <label className="wizard-choice wizard-choice--level" key={label}>
                                                        <input type="radio" name="level" checked={posting.level === label} onChange={() => update("level", label)} />
                                                        <span>{label}<small>{detail}</small></span>
                                                    </label>
                                                ))}
                                            </div>
                                        </FieldGroup>

                                        <div className="wizard-work-row">
                                            <FieldGroup id="wizard-work-mode" label={requiredLabel("Hình thức làm việc")} invalid={invalid("wizard-work-mode")}>
                                                <div className="wizard-segment">
                                                    {workModes.map(({ value, label, icon: Icon }) => (
                                                        <label className="wizard-choice" key={value}>
                                                            <input type="radio" name="work-mode" checked={posting.workMode === value} onChange={() => update("workMode", value)} />
                                                            <Icon size={16} /><span>{label}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </FieldGroup>
                                            <div className="wizard-field">
                                                <label htmlFor="wizard-location">{requiredLabel("Địa điểm làm việc")}</label>
                                                <div className="wizard-input-icon">
                                                    <MapPin size={17} aria-hidden="true" />
                                                    <select className="wizard-input wizard-location" id="wizard-location" required
                                                        aria-invalid={invalid("wizard-location") || undefined} value={posting.location}
                                                        onChange={(event) => update("location", event.target.value)}>
                                                        <option value="" disabled>Chọn tỉnh hoặc thành phố</option>
                                                        {posting.location && !cities.includes(posting.location) && !provinces.includes(posting.location) && (
                                                            <option value={posting.location}>{posting.location}</option>
                                                        )}
                                                        <optgroup label="Thành phố trực thuộc Trung ương">
                                                            {cities.map((city) => <option key={city} value={city}>{city}</option>)}
                                                        </optgroup>
                                                        <optgroup label="Tỉnh">
                                                            {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
                                                        </optgroup>
                                                    </select>
                                                    <ChevronDown size={16} className="wizard-location-chevron" aria-hidden="true" />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {step === 1 && (
                                    <>
                                        <SkillField id="wizard-must-have" label="Kỹ năng bắt buộc (Must-have)" skills={posting.mustHave} otherSkills={posting.niceToHave} required
                                            invalid={invalid("wizard-must-have")} suggestions={[...new Set([...(specialties.find(item => item.label === posting.specialty)?.skills ?? []), ...catalog.rows.map(skill => skill.name)])]}
                                            onChange={(values) => update("mustHave", values)} />
                                        <SkillField id="wizard-nice-to-have" label="Kỹ năng ưu tiên (Nice-to-have)" skills={posting.niceToHave} otherSkills={posting.mustHave}
                                            suggestions={["Docker", "GitHub Actions", "AWS", "Linux", "Agile", "GraphQL"]} onChange={(values) => update("niceToHave", values)} />
                                        <div className="wizard-field wizard-range">
                                            <div className="wizard-field-heading">
                                                <label htmlFor="wizard-experience">Kinh nghiệm tối thiểu</label>
                                                <output htmlFor="wizard-experience">{posting.minExperience === 10 ? "10+" : posting.minExperience} năm</output>
                                            </div>
                                            <input type="range" id="wizard-experience" min="0" max="10" value={posting.minExperience}
                                                aria-valuetext={posting.minExperience === 10 ? "10 năm trở lên" : `${posting.minExperience} năm`}
                                                onChange={(event) => update("minExperience", event.target.valueAsNumber)} />
                                            <div className="wizard-range-labels" aria-hidden="true"><span>0 năm</span><span>5 năm</span><span>10+ năm</span></div>
                                        </div>
                                        <div className="wizard-field">
                                            <div className="wizard-field-heading">
                                                <label htmlFor="wizard-description">{requiredLabel("Mô tả công việc & yêu cầu kỹ thuật")}</label>
                                                <button className="wizard-button wizard-button--tint" type="button" onClick={fillTemplate}><Sparkles size={16} />Tự động điền mẫu chuẩn IT</button>
                                            </div>
                                            <textarea id="wizard-description" className="wizard-input wizard-textarea" required aria-invalid={invalid("wizard-description") || undefined}
                                                placeholder="Mô tả trách nhiệm chính, sản phẩm hoặc hệ thống đang xây dựng và yêu cầu kỹ thuật."
                                                value={posting.description} onChange={(event) => update("description", event.target.value)} rows={7} />
                                        </div>
                                    </>
                                )}

                                {step === 2 && (
                                    <>
                                        <FieldGroup id="wizard-salary" label={requiredLabel("Khoảng lương theo tháng")} invalid={invalid("wizard-salary")}>
                                            <div className="wizard-field-heading wizard-salary-heading">
                                                <div className="wizard-segment" role="group" aria-label="Loại tiền tệ">
                                                    {(["VND", "USD"] as const).map((currency) => (
                                                        <label className="wizard-choice" key={currency}>
                                                            <input type="radio" name="currency" checked={posting.salaryCurrency === currency} onChange={() => update("salaryCurrency", currency)} />
                                                            <span>{currency === "VND" ? "VNĐ" : "USD"}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                                <label className="wizard-checkbox">
                                                    <input type="checkbox" checked={posting.salaryNegotiable} onChange={(event) => update("salaryNegotiable", event.target.checked)} />Thỏa thuận
                                                </label>
                                            </div>
                                            <div className="wizard-form-grid">
                                                {(["salaryMin", "salaryMax"] as const).map((key) => (
                                                    <div className="wizard-field" key={key}>
                                                        <label htmlFor={`wizard-${key}`}>{key === "salaryMin" ? "Tối thiểu" : "Tối đa"} ({posting.salaryCurrency === "VND" ? "VNĐ" : "USD"})</label>
                                                        <input type="number" min="1" step="1" id={`wizard-${key}`} className="wizard-input" inputMode="numeric"
                                                            aria-invalid={invalid("wizard-salary") || undefined} disabled={posting.salaryNegotiable}
                                                            value={posting[key] ?? ""} placeholder={posting.salaryCurrency === "VND" ? (key === "salaryMin" ? "25000000" : "40000000") : (key === "salaryMin" ? "1000" : "1600")}
                                                            onChange={(event) => update(key, Number.isNaN(event.target.valueAsNumber) ? null : event.target.valueAsNumber)} />
                                                    </div>
                                                ))}
                                            </div>
                                            {invalid("wizard-salary") && (
                                                <p className="wizard-field-error">Nhập hai mức lương nguyên dương, với mức tối đa từ mức tối thiểu trở lên, hoặc chọn Thỏa thuận.</p>
                                            )}
                                            <p className="wizard-hint wizard-exchange">
                                                {isSalaryValid(posting) && !posting.salaryNegotiable && posting.salaryMin !== null && posting.salaryMax !== null
                                                    ? `≈ ${numberFormat.format(posting.salaryMin * conversionFactor)} – ${numberFormat.format(posting.salaryMax * conversionFactor)} ${rangeCurrency}/tháng · ` : ""}
                                                Tỷ giá tham chiếu cố định · 1 USD = {numberFormat.format(referenceRate)} VNĐ.
                                            </p>
                                        </FieldGroup>

                                        <FieldGroup id="wizard-benefits" label="Phúc lợi dành cho nhân sự IT">
                                            <div className="wizard-choice-grid wizard-choice-grid--perks">
                                                {perks.map(({ label, icon: Icon }) => (
                                                    <label className="wizard-choice" key={label}>
                                                        <input type="checkbox" checked={posting.benefits.includes(label)} onChange={(event) =>
                                                            update("benefits", event.target.checked ? [...posting.benefits, label] : posting.benefits.filter((value) => value !== label))} />
                                                        <Icon size={18} /><span>{label}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </FieldGroup>
                                        <PipelineBuilder rounds={posting.pipeline} onChange={(rounds) => update("pipeline", rounds)} invalid={invalid("wizard-pipeline")} />
                                    </>
                                )}

                                {step === 3 && (
                                    <>
                                        <FieldGroup id="wizard-publish-mode" label="Chế độ đăng">
                                            <div className="wizard-choice-grid wizard-choice-grid--publish">
                                                {publishModes.map(({ value, label, description, icon: Icon }) => (
                                                    <label className="wizard-choice wizard-choice--publish" key={value}>
                                                        <input type="radio" name="publish-mode" checked={posting.publishMode === value} onChange={() => update("publishMode", value)} />
                                                        <Icon size={20} /><span>{label}<small>{description}</small></span>
                                                    </label>
                                                ))}
                                            </div>
                                        </FieldGroup>
                                        {posting.publishMode === "SCHEDULED" && (
                                            <div className="wizard-field wizard-schedule">
                                                <label htmlFor="wizard-schedule">{requiredLabel("Thời điểm đăng (giờ Việt Nam, UTC+7)")}</label>
                                                <input type="datetime-local" required className="wizard-input" id="wizard-schedule"
                                                    aria-invalid={invalid("wizard-schedule") || undefined} value={posting.scheduledAt}
                                                    onChange={(event) => update("scheduledAt", event.target.value)} />
                                            </div>
                                        )}

                                        {posting.publishMode !== "INTERNAL" && <SocialSelection selected={connections} onChange={setConnections} />}
                                        <section className="wizard-review-section" aria-labelledby="wizard-checklist-title">
                                            <div className="wizard-field-heading">
                                                <h3 id="wizard-checklist-title"><ListChecks size={19} />Checklist trước khi đăng</h3>
                                                <span className="wizard-review-count">{reviewChecks.filter((check) => check.valid).length}/{reviewChecks.length} mục</span>
                                            </div>
                                            <ul className="wizard-checklist">
                                                {reviewChecks.map((check) => (
                                                    <li key={check.id} data-ready={check.valid}>
                                                        {check.valid ? <Check size={16} /> : <Circle size={14} />}
                                                        <span>{check.label}{!check.valid && check.optional && <small> (tùy chọn)</small>}</span>
                                                        {!check.valid && <button type="button" onClick={() => goToCheck(check)} aria-label={`Bổ sung ${check.label.toLocaleLowerCase("vi")}`}>Bổ sung</button>}
                                                    </li>
                                                ))}
                                            </ul>
                                        </section>

                                        <section className="wizard-review-section" aria-labelledby="wizard-preview-title">
                                            <h3 id="wizard-preview-title"><Eye size={19} />Xem trước thẻ việc làm</h3>
                                            <JobCard job={preview} preview />
                                        </section>
                                    </>
                                )}
                            </div>
                        </fieldset>

                        {error && <p className="wizard-error" role="alert" ref={errorAlert} tabIndex={-1}>{error}</p>}
                        <footer className="wizard-card-footer">
                            {step > 0
                                ? <button className="wizard-button wizard-button--secondary" type="button" disabled={saving} onClick={() => navigateStep(step - 1)}><ArrowLeft size={17} />Quay lại</button>
                                : <Link className="wizard-button wizard-button--secondary" to={ROUTES.RECRUITER.JOBS}><ArrowLeft size={17} />Quay lại</Link>}
                            <span className="wizard-footer-status" data-saved={Boolean(savedNotice)} role="status">{savedNotice || `Bước ${step + 1} / ${steps.length}`}</span>
                            <button className="wizard-button wizard-button--primary" type="submit" disabled={saving}>
                                {saving ? "Đang lưu…" : step === 3 ? publishLabels[posting.publishMode].action : "Tiếp tục"}
                                {step === 3 ? <Send size={16} /> : <ArrowRight size={18} />}
                            </button>
                        </footer>
                    </form>
                </div>
            )}
        </div>
    );
}

export default CreateJobWizard;
