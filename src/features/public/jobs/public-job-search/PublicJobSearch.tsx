import type { FormEvent, ReactNode } from "react";
import {
    BriefcaseBusiness,
    MapPin,
    Search,
    Wallet,
} from "lucide-react";
import { Dropdown } from "../../../../components/common";
import styles from "./PublicJobSearch.module.css";

export interface PublicJobSearchValues {
    q: string;
    location: string;
    min: string;
    level: string;
}

interface PublicJobSearchProps {
    home: boolean;
    values: PublicJobSearchValues;
    locations: readonly string[];
    levels: readonly string[];
    salaryOptions: readonly number[];
    onSubmit: (values: PublicJobSearchValues) => void;
    onQuickSearch: (keyword: string) => void;
}

function PublicJobSearch({
    home,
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
                        {home ? <><em>Việc làm IT</em> đúng với bạn.</> : <>Khám phá <em>việc làm IT</em> phù hợp với năng lực của bạn</>}
                    </h1>
                    <p>
                        Tìm vị trí theo công nghệ, cấp bậc và mức lương. Xem chi tiết công việc
                        ngay cả khi chưa có tài khoản.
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
                        {home && <span className={styles.keywordLabel}>Từ khóa việc làm</span>}
                        <span className={styles.keyword}>
                            <Search size={20} aria-hidden="true" />
                            <input
                                name="q"
                                defaultValue={keyword}
                                placeholder={home ? "Vị trí hoặc kỹ năng" : "Ví dụ: AI Engineer, Golang hoặc React"}
                                aria-label="Từ khóa việc làm"
                            />
                        </span>
                    </label>
                    <div className={styles.searchFields}>
                        <SearchSelect
                            name="location"
                            label="Địa điểm"
                            icon={<MapPin size={18} />}
                            current={location}
                            emptyLabel={home ? "Mọi địa điểm" : "Tất cả địa điểm"}
                            options={locations.map((value) => ({ value, label: value }))}
                        />
                        <SearchSelect
                            name="min"
                            label="Mức lương"
                            icon={<Wallet size={18} />}
                            current={salary}
                            emptyLabel={home ? "Mọi mức lương" : "Tất cả mức lương"}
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
                            emptyLabel={home ? "Mọi cấp bậc" : "Tất cả cấp bậc"}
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
        <div className={styles.searchSelect}>
            <span aria-hidden="true">{icon}</span>
            <Dropdown
                label={label}
                name={name}
                defaultValue={current}
                placeholder={emptyLabel}
                options={options}
            />
        </div>
    );
}

export default PublicJobSearch;
