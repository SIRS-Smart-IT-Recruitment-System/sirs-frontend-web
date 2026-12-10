import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { isAxiosError } from "axios";
import {
    BriefcaseBusiness,
    CalendarDays,
    CircleDollarSign,
    MapPin,
} from "lucide-react";

import Button from "../../../../components/common/button/Button";
import Input from "../../../../components/common/input/Input";
import Modal from "../../../../components/common/modal/Modal";
import Dropdown from "../../../../components/common/dropdown/Dropdown";
import Textarea from "../../../../components/common/textarea/Textarea";
import { jobDeadlineISO } from "../../../../constants/jobPreviewData";
import { apiErrorMessage } from "../../../../services/api";
import type { JobPreview } from "../../../../types/jobTypes";

import styles from "./JobFormModal.module.css";

export type JobDraft = Pick<
    JobPreview,
    | "title"
    | "location"
    | "salary"
    | "level"
    | "workType"
    | "category"
    | "deadline"
    | "description"
    | "requirements"
    | "benefits"
>;

interface JobFormModalProps {
    isOpen: boolean;
    job?: JobPreview | null;
    onClose: () => void;
    onSave: (draft: JobDraft) => Promise<void>;
}

const emptyDraft: JobDraft = {
    title: "",
    location: "TP. Hồ Chí Minh",
    salary: "25–40 triệu",
    level: "Middle",
    workType: "Toàn thời gian",
    category: "Công nghệ thông tin",
    deadline: "",
    description: "",
    requirements: [],
    benefits: [],
};

const levelOptions = [
    { label: "Mọi cấp bậc", value: "Mọi cấp bậc" },
    { label: "Intern", value: "Intern" },
    { label: "Fresher", value: "Fresher" },
    { label: "Junior", value: "Junior" },
    { label: "Middle", value: "Middle" },
    { label: "Senior", value: "Senior" },
    { label: "Lead", value: "Lead" },
    { label: "Manager", value: "Manager" },
];

const workTypeOptions = [
    { label: "Toàn thời gian", value: "Toàn thời gian" },
    { label: "Bán thời gian", value: "Bán thời gian" },
    { label: "Hợp đồng", value: "Hợp đồng" },
    { label: "Thực tập", value: "Thực tập" },
    { label: "Onsite", value: "Onsite" },
    { label: "Hybrid", value: "Hybrid" },
    { label: "Từ xa (Remote)", value: "Từ xa" },
];

function getJobDraft(job?: JobPreview | null): JobDraft {
    if (!job) {
        return emptyDraft;
    }

    return {
        title: job.title,
        location: job.location,
        salary: job.salary,
        level: job.level,
        workType: job.workType === "Remote" ? "Từ xa" : job.workType,
        category: job.category,
        deadline: job.deadline,
        description: job.description,
        requirements: job.requirements,
        benefits: job.benefits,
    };
}

function saveErrorMessage(error: unknown) {
    if (!isAxiosError(error)) return apiErrorMessage(error, "Không lưu được tin tuyển dụng.");

    const status = error.response?.status;
    const isProfileRequest = error.config?.url?.includes("/profile");
    const operation = isProfileRequest ? "Kiểm tra hồ sơ nhà tuyển dụng" : "Lưu tin tuyển dụng";
    if (status === 403) return apiErrorMessage(error, `${operation} bị từ chối. Hãy kiểm tra quyền và liên kết doanh nghiệp.`);
    if (!status) {
        return isProfileRequest
            ? "Không nhận được phản hồi khi kiểm tra hồ sơ nhà tuyển dụng. Hãy thử lại."
            : "Không nhận được phản hồi khi lưu tin. Hãy kiểm tra danh sách tin trước khi gửi lại.";
    }
    if (status >= 500) {
        return isProfileRequest
            ? `Dịch vụ hồ sơ gặp lỗi (${status}). Tin chưa được gửi.`
            : `API tuyển dụng gặp lỗi (${status}). Hãy kiểm tra danh sách tin trước khi gửi lại.`;
    }
    return apiErrorMessage(error, `${operation} không thành công (HTTP ${status}).`);
}

function JobFormModal({
    isOpen,
    job,
    onClose,
    onSave,
}: JobFormModalProps) {
    const [draft, setDraft] = useState<JobDraft>(() => getJobDraft(job));
    const [requirementsText, setRequirementsText] = useState(
        () => job?.requirements.join("\n") ?? "Thành thạo công nghệ và ngôn ngữ chuyên môn\nCó kinh nghiệm làm việc với Git và quy trình Agile\nKhả năng giải quyết vấn đề và giao tiếp tốt"
    );
    const [benefitsText, setBenefitsText] = useState(
        () => job?.benefits.join("\n") ?? "Lương thưởng cạnh tranh và đánh giá định kỳ\nBảo hiểm sức khỏe mở rộng\nNgân sách phát triển chuyên môn và thiết bị làm việc"
    );
    const [error, setError] = useState("");

    const [saving, setSaving] = useState(false);

    const updateDraft = (
        event: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value } = event.target;
        setError("");

        setDraft((currentDraft) => ({
            ...currentDraft,
            [name]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (saving) return;

        if (!draft.title.trim()) {
            setError("Vui lòng nhập tiêu đề tin tuyển dụng.");
            return;
        }
        if (!draft.description.trim() || !draft.location.trim() || !draft.workType || !draft.level) {
            setError("Nhập mô tả, địa điểm, hình thức và cấp bậc của vị trí.");
            return;
        }

        const requirements = requirementsText.split("\n").map((item) => item.trim()).filter(Boolean);
        if (!requirements.length && (!job || job.requirements.length)) {
            setError("Vui lòng nhập ít nhất một yêu cầu cho vị trí.");
            return;
        }

        if (draft.deadline && draft.deadline !== job?.deadline && !jobDeadlineISO(draft.deadline)) {
            setError("Nhập hạn nộp hợp lệ theo dạng DD/MM/YYYY hoặc YYYY-MM-DD.");
            return;
        }

        setSaving(true);
        setError("");
        try {
            await onSave({
                ...draft,
                requirements,
                benefits: benefitsText
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean),
            });
        } catch (cause) {
            setError(saveErrorMessage(cause));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={() => { if (!saving) onClose(); }}
            title={job ? "Chỉnh sửa tin tuyển dụng" : "Đăng tin tuyển dụng mới"}
            footer={(
                <>
                    {error && <p className={styles.saveError} role="alert">{error}</p>}
                    <div className={styles.formFooter}>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={saving}
                            onClick={onClose}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="submit"
                            loading={saving}
                            form="company-job-form"
                        >
                            {saving ? "Đang lưu…" : job ? "Lưu thay đổi" : "Đăng tin tuyển dụng"}
                        </Button>
                    </div>
                </>
            )}
        >
            <form
                id="company-job-form"
                className={styles.jobForm}
                onSubmit={handleSubmit}
            >
                <Input
                    label="Tiêu đề tin tuyển dụng *"
                    name="title"
                    value={draft.title}
                    onChange={updateDraft}
                    placeholder="Ví dụ: Backend Developer — Java"
                    leftIcon={<BriefcaseBusiness size={17} />}
                />

                <div className={styles.formGrid}>
                    <Input
                        label="Vị trí / chuyên môn"
                        name="category"
                        value={draft.category}
                        disabled
                        title="Job API chưa có trường chuyên môn riêng."
                        placeholder="Ví dụ: Backend, Frontend, DevOps..."
                    />
                    <Input
                        label="Mức lương dự kiến"
                        name="salary"
                        value={draft.salary}
                        onChange={updateDraft}
                        placeholder="Ví dụ: 30–45 triệu"
                        leftIcon={<CircleDollarSign size={17} />}
                    />
                    <Input
                        label="Địa điểm làm việc *"
                        name="location"
                        value={draft.location}
                        onChange={updateDraft}
                        placeholder="Hà Nội, TP.HCM, Đà Nẵng..."
                        leftIcon={<MapPin size={17} />}
                    />
                    <Dropdown
                        label="Cấp bậc kinh nghiệm"
                        name="level"
                        value={draft.level}
                        onValueChange={(level) => setDraft((current) => ({ ...current, level }))}
                        options={levelOptions}
                    />
                    <Dropdown
                        label="Hình thức làm việc"
                        name="workType"
                        value={draft.workType}
                        onValueChange={(workType) => setDraft((current) => ({ ...current, workType }))}
                        options={workTypeOptions}
                    />
                </div>

                <Input
                    label="Hạn nộp hồ sơ"
                    name="deadline"
                    value={draft.deadline}
                    onChange={updateDraft}
                    placeholder="Ví dụ: 30/12/2026 hoặc YYYY-MM-DD"
                    leftIcon={<CalendarDays size={17} />}
                />

                <Textarea
                    label="Mô tả công việc *"
                    name="description"
                    value={draft.description}
                    onChange={updateDraft}
                    placeholder="Mô tả chi tiết vai trò, trách nhiệm và sản phẩm của dự án..."
                />

                <div className={styles.formGrid}>
                    <Textarea
                        label="Yêu cầu kỹ năng (Mỗi yêu cầu một dòng) *"
                        value={requirementsText}
                        onChange={(event) => {
                            setRequirementsText(event.target.value);
                        }}
                        placeholder="Ví dụ:&#10;Thành thạo Java và Spring Boot&#10;Hiểu biết về PostgreSQL và Docker&#10;Kinh nghiệm thiết kế RESTful API"
                    />
                    <Textarea
                        label="Quyền lợi & Đãi ngộ (Mỗi quyền lợi một dòng)"
                        value={benefitsText}
                        onChange={(event) => {
                            setBenefitsText(event.target.value);
                        }}
                        placeholder="Ví dụ:&#10;Lương tháng 13 và thưởng dự án&#10;Bảo hiểm sức khỏe cao cấp&#10;Cấp laptop Macbook / Thinkpad"
                    />
                </div>
            </form>
        </Modal>
    );
}

export default JobFormModal;
