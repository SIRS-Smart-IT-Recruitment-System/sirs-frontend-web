import type { FormEvent } from "react";
import { Search } from "lucide-react";
import { Dropdown } from "../../../../components/common";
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
            <div className={styles.heroInner}>
                <div className={styles.intro}>
                    <h1 id="public-jobs-heading">
                        <em>Việc làm IT</em> đúng với bạn
                    </h1>
                    <p>
                        Tìm vị trí theo công nghệ, cấp bậc và mức lương. Xem chi tiết công việc
                        ngay cả khi chưa có tài khoản
                    </p>
                </div>
                <form
                    className={styles.searchPanel}
                    role="search"
                    onSubmit={submitSearch}
                    key={JSON.stringify([keyword, location, salary, level])}
                    aria-label="Tìm kiếm và lọc việc làm"
                >
                    <label className={styles.keywordField}>
                        <span className={styles.keywordLabel}>Từ khóa việc làm</span>
                        <span className={styles.keyword}>
                            <Search size={20} aria-hidden="true" />
                            <input
                                name="q"
                                defaultValue={keyword}
                                placeholder="Vị trí hoặc kỹ năng"
                                aria-label="Từ khóa việc làm"
                            />
                        </span>
                    </label>
                    <div className={styles.searchFields}>
                        <SearchSelect
                            name="location"
                            label="Địa điểm"
                            current={location}
                            placeholder="Mọi địa điểm"
                            options={locations.map((value) => ({ value, label: value }))}
                        />
                        <SearchSelect
                            name="min"
                            label="Mức lương"
                            current={salary}
                            placeholder="Mọi mức lương"
                            options={salaryOptions.map((value) => ({
                                value: String(value),
                                label: "Từ " + value + " triệu",
                            }))}
                        />
                        <SearchSelect
                            name="level"
                            label="Cấp bậc"
                            current={level}
                            placeholder="Mọi cấp bậc"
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
            </div>
        </section>
    );
}

interface SearchSelectProps {
    name: string;
    label: string;
    current: string;
    placeholder: string;
    options: { value: string; label: string }[];
}

function SearchSelect({
    name,
    label,
    current,
    placeholder,
    options,
}: SearchSelectProps) {
    return (
        <div className={styles.searchSelect}>
            <Dropdown
                label={label}
                name={name}
                defaultValue={current}
                placeholder={placeholder}
                options={options}
            />
        </div>
    );
}

export default PublicJobSearch;
