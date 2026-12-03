import type { ReactNode } from "react";
import {
    BriefcaseBusiness,
    Building2,
    Code2,
    Wallet,
} from "lucide-react";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./PublicJobStats.module.css";

function PublicJobStats({ jobs }: { jobs: readonly JobPreview[] }) {
    const highestSalary = Math.max(0, ...jobs.map((job) => job.salaryMax));
    return (
        <div
            className={styles.stats}
            aria-label="Tổng quan danh sách việc làm"
        >
            <Stat
                icon={<BriefcaseBusiness size={22} />}
                value={String(jobs.length)}
                label="Việc làm đang mở"
            />
            <Stat
                icon={<Building2 size={22} />}
                value={String(new Set(jobs.map((job) => job.company)).size)}
                label="Doanh nghiệp IT"
            />
            <Stat
                icon={<Wallet size={22} />}
                value={highestSalary > 0 ? highestSalary + " triệu" : "—"}
                label="Mức lương cao nhất"
            />
            <Stat
                icon={<Code2 size={22} />}
                value={String(
                    new Set(jobs.flatMap((job) => job.technologies ?? [])).size
                )}
                label="Công nghệ trong danh sách"
            />
        </div>
    );
}

interface StatProps {
    icon: ReactNode;
    value: string;
    label: string;
}

function Stat({ icon, value, label }: StatProps) {
    return (
        <div className={styles.stat}>
            <span>{icon}</span>
            <div>
                <strong>{value}</strong>
                <small>{label}</small>
            </div>
        </div>
    );
}

export default PublicJobStats;
