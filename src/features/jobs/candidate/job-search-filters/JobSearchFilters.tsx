import type { FormEvent } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import Button from "../../../../components/common/button/Button";
import Input from "../../../../components/common/input/Input";
import Dropdown from "../../../../components/common/dropdown/Dropdown";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./JobSearchFilters.module.css";

export interface JobFilters {
    q: string;
    location: string;
    level: string;
    workType: string;
    minSalary: string;
}

const jobFields = [
    {
        name: "location",
        label: "Địa điểm",
        placeholder: "Tất cả địa điểm",
    },
    {
        name: "level",
        label: "Cấp bậc",
        placeholder: "Tất cả cấp bậc",
    },
    {
        name: "workType",
        label: "Hình thức",
        placeholder: "Tất cả hình thức",
    },
] as const;

const salaryOptions = [20, 30, 40].map((salary) => ({
    label: "Từ " + salary + " triệu",
    value: String(salary),
}));

interface JobSearchFiltersProps {
    filters: JobFilters;
    jobs: JobPreview[];
    onApply: (filters: JobFilters) => void;
    onClear: () => void;
}

function JobSearchFilters({
    filters,
    jobs,
    onApply,
    onClear,
}: JobSearchFiltersProps) {
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        onApply({
            q: String(data.get("q") ?? "").trim(),
            location: String(data.get("location") ?? ""),
            level: String(data.get("level") ?? ""),
            workType: String(data.get("workType") ?? ""),
            minSalary: String(data.get("minSalary") ?? ""),
        });
    }

    return (
        <form
            className={styles.form}
            role="search"
            aria-labelledby="job-search-filters"
            onSubmit={submit}
            onReset={onClear}
        >
            <div className={styles.heading}>
                <span className={styles.icon}>
                    <SlidersHorizontal
                        size={19}
                        aria-hidden="true"
                    />
                </span>
                <h2 id="job-search-filters">Bộ lọc việc làm</h2>
            </div>

            <div className={styles.fields}>
                <Input
                    name="q"
                    label="Từ khóa"
                    defaultValue={filters.q}
                    placeholder="Tên vị trí, công ty hoặc kỹ năng"
                    leftIcon={<Search size={17} />}
                />
                {jobFields.map(({ name, label, placeholder }) => (
                    <Dropdown
                        key={name}
                        name={name}
                        label={label}
                        defaultValue={filters[name]}
                        placeholder={placeholder}
                        options={[...new Set(jobs.map((job) => job[name]))].map(
                            (value) => ({ label: value, value })
                        )}
                    />
                ))}
                <Dropdown
                    name="minSalary"
                    label="Lương tối thiểu"
                    defaultValue={filters.minSalary}
                    placeholder="Không giới hạn"
                    options={salaryOptions}
                />
            </div>
            <div className={styles.actions}>
                <Button
                    type="reset"
                    variant="outline"
                >
                    Xóa bộ lọc
                </Button>
                <Button
                    type="submit"
                    className={styles.submit}
                >
                    <Search
                        size={16}
                        aria-hidden="true"
                    />{" "}
                    Tìm việc
                </Button>
            </div>
        </form>
    );
}

export default JobSearchFilters;
