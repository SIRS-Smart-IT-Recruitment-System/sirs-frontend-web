import { isAxiosError } from "axios";
import { skillsInText } from "../features/company/jobs/jobSkills";
import type { JobPostingPayload } from "../features/company/jobs/create-job-wizard/CreateJobWizard";
import type { JobDraft } from "../features/company/jobs/job-form-modal/JobFormModal";
import { jobDeadlineISO } from "../constants/jobPreviewData";
import type { JobItem, JobPreview, JobSearchParams, JobSearchResult } from "../types/jobTypes";
import api from "./api";
import { ensureRecruiterProfileForPosting } from "./recruiterProfileService";

const publicPath = "/api/v1/jobs";
const companyPath = "/api/v1/company/jobs";

const workTypes = {
    FULL_TIME: "Toàn thời gian",
    PART_TIME: "Bán thời gian",
    CONTRACT: "Hợp đồng",
    INTERNSHIP: "Thực tập",
    REMOTE: "Từ xa",
    HYBRID: "Hybrid",
};
const levels = {
    ALL_LEVELS: "Mọi cấp bậc",
    INTERN: "Intern",
    FRESHER: "Fresher",
    JUNIOR: "Junior",
    MIDDLE: "Middle",
    SENIOR: "Senior",
    LEAD: "Lead",
    MANAGER: "Manager",
};

type Status = "DRAFT" | "OPEN" | "CLOSED" | "EXPIRED";

interface ApiJob {
    id: string;
    title: string;
    companyId?: string;
    companyName?: string;
    companyLogoUrl?: string;
    description?: string;
    requirements?: string;
    benefits?: string;
    location?: string;
    employmentType?: keyof typeof workTypes;
    experienceLevel?: keyof typeof levels;
    salaryMin?: number;
    salaryMax?: number;
    salaryCurrency?: string;
    isSalaryNegotiable?: boolean;
    requiredSkills?: string[];
    publishAt?: string;
    postingDetails?: {
        specialty: string;
        minExperience: number;
        niceToHave: string[];
        interviewRounds: string[];
    };
    status?: Status;
    deadline?: string;
    createdAt?: string;
}

interface JobPage {
    content: ApiJob[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    last: boolean;
}

function enumValue<T extends string>(labels: Record<T, string>, input?: string) {
    if (!input) return undefined;
    const normalized = input.trim().toLowerCase();
    return (Object.keys(labels) as T[]).find((key) =>
        key.toLowerCase() === normalized || labels[key].toLowerCase() === normalized
    );
}

function splitText(value?: string) {
    return value?.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) ?? [];
}

export function formatJobSalary(job: Pick<ApiJob, "salaryMin" | "salaryMax" | "salaryCurrency" | "isSalaryNegotiable">) {
    if (job.isSalaryNegotiable) return "Thỏa thuận";
    const values = [job.salaryMin, job.salaryMax].filter((value): value is number =>
        typeof value === "number" && Number.isFinite(value) && value > 0
    );
    if (!values.length) return "Chưa công bố";
    const currency = job.salaryCurrency || "VND";
    const format = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2, useGrouping: false });
    const formatted = [...new Set(values)].map((value) => format.format(currency === "VND" ? value / 1_000_000 : value));
    return formatted.join("–") + (currency === "VND" ? " triệu" : " " + currency);
}

function formatWorkType(job: ApiJob) {
    if (!job.employmentType) return "";
    if (job.postingDetails) {
        if (job.employmentType === "FULL_TIME") return "Onsite";
        if (job.employmentType === "REMOTE") return "Remote";
    }
    return workTypes[job.employmentType] ?? job.employmentType;
}

function toJobPreview(job: ApiJob): JobPreview {
    if (!job?.id) throw new Error("Phản hồi việc làm thiếu mã tin.");
    const company = job.companyName?.trim() || "Doanh nghiệp";
    const postingDate = job.publishAt ?? job.createdAt;
    const date = postingDate ? new Date(postingDate) : undefined;
    const hasDate = date && Number.isFinite(date.getTime());
    const status = job.status === "DRAFT" ? "Bản nháp"
        : job.status === "CLOSED" || job.status === "EXPIRED" ? "Đã đóng"
        : job.publishAt && Date.parse(job.publishAt) > Date.now() ? "Đã lên lịch" : "Đang mở";
    const currency = job.salaryCurrency || "VND";
    return {
        id: job.id,
        title: job.title,
        companyId: job.companyId,
        company,
        initials: company.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase(),
        location: job.location ?? "",
        salary: formatJobSalary(job),
        salaryMin: currency === "VND" ? (job.salaryMin ?? 0) / 1_000_000 : 0,
        salaryMax: currency === "VND" ? (job.salaryMax ?? 0) / 1_000_000 : 0,
        salaryCurrency: currency,
        salaryAmountMin: job.salaryMin,
        salaryAmountMax: job.salaryMax,
        level: job.experienceLevel ? levels[job.experienceLevel] ?? job.experienceLevel : "",
        workType: formatWorkType(job),
        category: job.postingDetails?.specialty || "Công nghệ thông tin",
        postedAt: hasDate ? date.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "—",
        postedDaysAgo: hasDate ? Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000)) : undefined,
        technologies: job.requiredSkills ?? [],
        niceToHaveSkills: job.postingDetails?.niceToHave,
        interviewRounds: job.postingDetails?.interviewRounds,
        deadline: job.deadline?.split("T", 1)[0] ?? "",
        description: job.description ?? "",
        requirements: splitText(job.requirements),
        benefits: splitText(job.benefits),
        status,
    };
}

function toJobItem(raw: ApiJob): JobItem {
    const job = toJobPreview(raw);
    return {
        jobId: job.id,
        title: job.title,
        companyId: raw.companyId,
        companyName: job.company,
        companyLogoUrl: raw.companyLogoUrl,
        location: job.location,
        salaryRange: job.salary,
        jobType: raw.employmentType,
        experienceLevel: raw.experienceLevel,
        category: job.category,
        skills: job.technologies ?? [],
        description: job.description,
        requirements: job.requirements,
        benefits: job.benefits,
        deadline: job.deadline,
        createdAt: raw.createdAt ?? "",
        status: raw.status,
    };
}

async function readJobPage(path: string, params: Record<string, string | number | string[] | undefined>, signal?: AbortSignal) {
    const { data } = await api.get<JobPage>(path, { params, signal, timeout: 15000 });
    if (!Array.isArray(data?.content)) throw new Error("Phản hồi danh sách việc làm không hợp lệ.");
    return data;
}

async function listJobs(path: string, signal?: AbortSignal) {
    const size = 50;
    const first = await readJobPage(path, { page: 0, size }, signal);
    const jobs = new Map(first.content.map((job) => [job.id, job]));
    for (let page = 1; page < first.totalPages; page += 1) {
        const next = await readJobPage(path, { page, size }, signal);
        if (next.page !== page) throw new Error("Phân trang việc làm không hợp lệ.");
        for (const job of next.content) jobs.set(job.id, job);
        if (next.last) break;
    }
    return { jobs: [...jobs.values()].map(toJobPreview), total: first.totalElements };
}

async function getRawJob(path: string, id: string, signal?: AbortSignal) {
    const { data } = await api.get<ApiJob>(path + "/" + encodeURIComponent(id), { signal, timeout: 15000 });
    return data;
}

function getSalary(salary: string, currency: string) {
    const values = salary.match(/\d+(?:[.,]\d+)?/g)?.map((value) => Number(value.replace(",", "."))) ?? [];
    const multiplier = currency === "VND" ? 1_000_000 : 1;
    if (!values.length) return {};
    return {
        salaryMin: Math.round(Math.min(...values) * multiplier),
        salaryMax: Math.round(Math.max(...values) * multiplier),
    };
}

function jobPayload(draft: JobDraft, existing?: JobPreview, status?: Status) {
    const salaryCurrency = existing?.salaryCurrency || "VND";
    const salary = existing && draft.salary === existing.salary
        ? { salaryMin: existing.salaryAmountMin, salaryMax: existing.salaryAmountMax }
        : getSalary(draft.salary, salaryCurrency);
    const requirements = draft.requirements.join("\n");
    return {
        title: draft.title.trim(),
        description: draft.description.trim(),
        requirements,
        benefits: draft.benefits.join("\n"),
        location: draft.location.trim(),
        employmentType: draft.workType === "Onsite" ? "FULL_TIME" : enumValue(workTypes, draft.workType),
        experienceLevel: enumValue(levels, draft.level),
        ...salary,
        salaryCurrency,
        isSalaryNegotiable: draft.salary.trim().toLocaleLowerCase("vi") === "thỏa thuận",
        requiredSkills: existing?.requirements.join("\n") === requirements
            ? existing.technologies ?? [] : skillsInText(requirements),
        deadline: jobDeadlineISO(draft.deadline),
        status,
    };
}

function matchableJobs(jobs: JobPreview[]) {
    return jobs.filter((job) => job.status === "Đang mở").map((job) => ({
        id: job.id,
        title: job.title,
        requiredSkills: job.technologies ?? [],
    }));
}

export type CompanyJobItem = ReturnType<typeof matchableJobs>[number];

export const jobService = {
    async listPublicJobs(signal?: AbortSignal) {
        return (await listJobs(publicPath, signal)).jobs.filter((job) => job.status === "Đang mở");
    },

    async listCompanyJobs(signal?: AbortSignal) {
        return (await listJobs(companyPath, signal)).jobs;
    },

    async getJobs(params: JobSearchParams = {}): Promise<JobSearchResult> {
        const pageSize = params.pageSize ?? 6;
        const result = await readJobPage(publicPath, {
            page: Math.max(0, (params.page ?? 1) - 1),
            size: pageSize,
            keyword: params.keyword?.trim() || undefined,
            location: params.location && params.location !== "ALL" ? params.location : undefined,
            level: enumValue(levels, params.experienceLevel),
            type: enumValue(workTypes, params.jobType),
        });
        return {
            items: result.content.map(toJobItem),
            total: result.totalElements,
            page: result.page + 1,
            pageSize: result.size,
            totalPages: Math.max(1, result.totalPages),
        };
    },

    async getJobById(id: string) {
        return { job: toJobItem(await getRawJob(publicPath, id)), isMockData: false };
    },

    async getJobDetail(id: string, signal?: AbortSignal) {
        return toJobPreview(await getRawJob(publicPath, id, signal));
    },

    async getCompanyJobDetail(id: string, signal?: AbortSignal) {
        try {
            return toJobPreview(await getRawJob(companyPath, id, signal));
        } catch (error) {
            if (!isAxiosError(error) || ![404, 405].includes(error.response?.status ?? 0)) throw error;
            const { jobs } = await listJobs(companyPath, signal);
            const job = jobs.find((item) => item.id === id);
            if (!job) throw error;
            return job;
        }
    },

    async getMatchingJobCatalog(signal?: AbortSignal): Promise<{ jobs: CompanyJobItem[]; source: string; companyTotal?: number }> {
        try {
            const { jobs, total } = await listJobs(companyPath, signal);
            return { jobs: matchableJobs(jobs), source: "Tin doanh nghiệp", companyTotal: total };
        } catch {
            signal?.throwIfAborted();
            try {
                const { jobs } = await listJobs(publicPath, signal);
                return { jobs: matchableJobs(jobs), source: "Tin công khai" };
            } catch {
                signal?.throwIfAborted();
                return { jobs: [], source: "Không tải được danh sách tin" };
            }
        }
    },

    async createWizardJob(posting: JobPostingPayload) {
        const years = posting.minExperience === 10 ? "10+" : String(posting.minExperience);
        const payload = {
            title: posting.title.trim(),
            description: posting.description.trim(),
            requirements: [
                ...(posting.minExperience ? [`Kinh nghiệm tối thiểu: ${years} năm`] : []),
                ...posting.mustHave,
                ...(posting.niceToHave.length ? [`Ưu tiên: ${posting.niceToHave.join(", ")}`] : []),
            ].join("\n"),
            benefits: posting.benefits.join("\n"),
            location: posting.location.trim(),
            employmentType: posting.workMode === "ONSITE" ? "FULL_TIME" : posting.workMode,
            experienceLevel: posting.level.toUpperCase(),
            salaryMin: posting.salaryNegotiable ? null : posting.salaryMin,
            salaryMax: posting.salaryNegotiable ? null : posting.salaryMax,
            salaryCurrency: posting.salaryCurrency,
            isSalaryNegotiable: posting.salaryNegotiable,
            requiredSkills: posting.mustHave,
            postingDetails: {
                specialty: posting.specialty,
                minExperience: posting.minExperience,
                niceToHave: posting.niceToHave,
                interviewRounds: posting.pipeline.filter((round) => round.enabled).map((round) => round.name),
            },
            internalOnly: posting.publishMode === "INTERNAL",
            publishAt: posting.publishMode === "SCHEDULED" ? posting.scheduledAt : undefined,
        };
        await ensureRecruiterProfileForPosting();
        const { data } = await api.post<ApiJob>(companyPath + "/wizard", payload, { timeout: 15000 });
        return toJobPreview(data);
    },

    async updateJob(job: JobPreview, draft: JobDraft, status?: Status) {
        const { data } = await api.put<ApiJob>(
            companyPath + "/" + encodeURIComponent(job.id),
            jobPayload(draft, job, status),
            { timeout: 15000 },
        );
        return toJobPreview(data);
    },

    async closeJob(id: string) {
        await api.delete(companyPath + "/" + encodeURIComponent(id), { timeout: 15000 });
    },
};
