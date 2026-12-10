import { SlidersHorizontal } from "lucide-react";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./JobCatalogFilters.module.css";

const technologies = [
    "Golang",
    "PyTorch",
    "React",
    "Kubernetes",
    "Kafka",
    "Java",
    "AWS",
];
const benefits = [
    "Cấp thiết bị làm việc",
    "Bảo hiểm sức khỏe mở rộng",
    "Cổ phần ESOP",
    "Ngân sách học tập hằng năm",
];

export type JobCatalogFilterGroup =
    | "tech"
    | "work"
    | "benefit";

interface JobCatalogFiltersProps {
    jobs: readonly JobPreview[];
    salaryOptions: readonly number[];
    selected: {
        work: readonly string[];
        tech: readonly string[];
        perks: readonly string[];
        salary: string;
        savedOnly: boolean;
    };
    savedCount: number;
    suggestions?: {
        selected: boolean;
        count: number;
        onToggle: () => void;
    };
    onToggleFilter: (group: JobCatalogFilterGroup, value: string) => void;
    onSalaryChange: (salary: string) => void;
    onToggleSavedOnly: () => void;
    onClear: () => void;
}

function JobCatalogFilters({
    jobs,
    salaryOptions,
    selected: {
        work,
        tech,
        perks,
        salary,
        savedOnly,
    },
    savedCount,
    suggestions,
    onToggleFilter,
    onSalaryChange,
    onToggleSavedOnly,
    onClear,
}: JobCatalogFiltersProps) {
    const workTypes = [...new Set(jobs.map((job) => job.workType))];

    return (
        <aside
            className={styles.side}
            aria-label="Bộ lọc việc làm"
        >
            <section className={styles.filters}>
                <div className={styles.filterHeading}>
                    <h2>
                        <SlidersHorizontal size={19} /> Bộ lọc chuyên sâu
                    </h2>
                    <button
                        type="button"
                        onClick={onClear}
                    >
                        Đặt lại
                    </button>
                </div>
                <fieldset>
                    <legend>Hình thức làm việc</legend>
                    {workTypes.map((type) => (
                        <label
                            key={type}
                            className={styles.check}
                        >
                            <input
                                type="checkbox"
                                checked={work.includes(type)}
                                onChange={() => onToggleFilter("work", type)}
                            />
                            {type}
                            <small>
                                {
                                    jobs.filter((job) => job.workType === type)
                                        .length
                                }
                            </small>
                        </label>
                    ))}
                </fieldset>
                <fieldset>
                    <legend>Mức lương tối thiểu (VNĐ)</legend>
                    {["", ...salaryOptions.map(String)].map((value) => (
                        <label
                            key={value}
                            className={styles.check}
                        >
                            <input
                                type="radio"
                                name="salary-filter"
                                checked={salary === value}
                                onChange={() => onSalaryChange(value)}
                            />
                            {value
                                ? "Từ " + value + " triệu"
                                : "Tất cả mức lương"}
                        </label>
                    ))}
                </fieldset>
                <fieldset>
                    <legend>Công nghệ cốt lõi</legend>
                    <div className={styles.techFilters}>
                        {technologies.map((value) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={tech.includes(value)}
                                onClick={() => onToggleFilter("tech", value)}
                            >
                                {value}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <fieldset>
                    <legend>Phúc lợi</legend>
                    {benefits.map((benefit) => (
                        <label
                            key={benefit}
                            className={styles.check}
                        >
                            <input
                                type="checkbox"
                                checked={perks.includes(benefit)}
                                onChange={() =>
                                    onToggleFilter("benefit", benefit)
                                }
                            />
                            {benefit}
                        </label>
                    ))}
                </fieldset>
                <label className={styles.check}>
                    <input
                        type="checkbox"
                        checked={savedOnly}
                        onChange={onToggleSavedOnly}
                    />
                    Chỉ xem tin đã lưu <small>{savedCount}</small>
                </label>
                {suggestions && (
                    <label className={styles.check}>
                        <input type="checkbox" checked={suggestions.selected} onChange={suggestions.onToggle} />
                        Chỉ xem gợi ý từ GitHub <small>{suggestions.count}</small>
                    </label>
                )}
            </section>
        </aside>
    );
}

export default JobCatalogFilters;
