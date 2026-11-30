import type { FormEvent, ReactNode } from "react";
import {
    BriefcaseBusiness,
    ChevronDown,
    MapPin,
    Search,
    Wallet,
} from "lucide-react";
import styles from "./PublicJobSearch.module.css";

export interface PublicJobSearchValues {
    q: string;
    location: string;
    min: string;
    level: string;
}

interface PublicJobSearchProps {
    values: PublicJobSearchValues;
    locations: readonly string[];
    levels: readonly string[];
    salaryOptions: readonly number[];
    onSubmit: (values: PublicJobSearchValues) => void;
    onQuickSearch: (keyword: string) => void;
}

function PublicJobSearch({
    values: {
        q: keyword,
        location,
        min: salary,
        level,
    },
    locations,
    levels,
    salaryOptions,
    onSubmit,
    onQuickSearch,
}: PublicJobSearchProps) {
    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        onSubmit({
            q: String(data.get("q") ?? "").trim(),
            location: String(data.get("location") ?? ""),
            min: String(data.get("min") ?? ""),
            level: String(data.get("level") ?? ""),
        });
    }

    return (
        <section
            className={styles.hero}
            aria-labelledby="public-jobs-heading"
        >
            <span className={styles.preview}>
                <span /> Khám phá việc làm IT · Dữ liệu minh họa
            </span>
            <h1 id="public-jobs-heading">
                Khám phá <em>việc làm IT</em> phù hợp với năng lực của bạn
            </h1>
            <p>
                Tìm vị trí theo công nghệ, cấp bậc và mức lương. Xem chi tiết công việc
                ngay cả khi chưa có tài khoản.
            </p>
            <form
                className={styles.searchPanel}
                role="search"
                onSubmit={submitSearch}
                key={JSON.stringify([keyword, location, salary, level])}
                aria-label="Tìm kiếm và lọc việc làm"
            >
                <label className={styles.keyword}>
                    <Search
                        size={20}
                        aria-hidden="true"
                    />
                    <input
                        name="q"
                        defaultValue={keyword}
                        placeholder="Ví dụ: AI Engineer, Golang hoặc React"
                        aria-label="Từ khóa việc làm"
                    />
                </label>
                <div className={styles.searchFields}>
                    <SearchSelect
                        name="location"
                        label="Địa điểm"
                        icon={<MapPin size={18} />}
                        current={location}
                        emptyLabel="Tất cả địa điểm"
                        options={locations.map((value) => ({ value, label: value }))}
                    />
                    <SearchSelect
                        name="min"
                        label="Mức lương"
                        icon={<Wallet size={18} />}
                        current={salary}
                        emptyLabel="Tất cả mức lương"
                        options={salaryOptions.map((value) => ({
                            value: String(value),
                            label: "Từ " + value + " triệu",
                        }))}
                    />
                    <SearchSelect
                        name="level"
                        label="Cấp bậc"
                        icon={<BriefcaseBusiness size={18} />}
                        current={level}
                        emptyLabel="Tất cả cấp bậc"
                        options={levels.map((value) => ({ value, label: value }))}
                    />
                    <button
                        className={styles.primary}
                        type="submit"
                    >
                        <Search size={18} /> Tìm kiếm việc làm
                    </button>
                </div>
                <div className={styles.quickSearch}>
                    <strong>Tìm kiếm nhanh</strong>
                    {["AI Engineer", "Golang", "DevOps", "React", "Java"].map(
                        (value) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => onQuickSearch(value)}
                                aria-pressed={keyword === value}
                            >
                                {value}
                            </button>
                        )
                    )}
                </div>
            </form>
        </section>
    );
}

interface SearchSelectProps {
    name: string;
    label: string;
    icon: ReactNode;
    current: string;
    emptyLabel: string;
    options: { value: string; label: string }[];
}

function SearchSelect({
    name,
    label,
    icon,
    current,
    emptyLabel,
    options,
}: SearchSelectProps) {
    return (
        <label className={styles.searchSelect}>
            {icon}
            <span>
                <small>{label}</small>
                <select
                    name={name}
                    defaultValue={current}
                    aria-label={label}
                >
                    <option value="">{emptyLabel}</option>
                    {options.map(({ value, label }) => (
                        <option
                            key={value}
                            value={value}
                        >
                            {label}
                        </option>
                    ))}
                </select>
            </span>
            <ChevronDown
                size={14}
                aria-hidden="true"
            />
        </label>
    );
}

export default PublicJobSearch;
