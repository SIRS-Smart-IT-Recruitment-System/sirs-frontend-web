import { Link, useLocation } from "react-router-dom";
import {
    BriefcaseBusiness,
    Code2,
    GraduationCap,
    TrendingUp,
} from "lucide-react";

import { useState } from "react";
import { Button } from "../../../../components/common";
import api from "../../../../services/api";
import { useRows } from "../../../workflow/workflow";
import w from "../../../workflow/Workflow.module.css";
import CandidatePanel, { CandidatePanelHeading } from "../candidate-panel/CandidatePanel";
import CandidatePortfolio from "../candidate-portfolio/CandidatePortfolio";
import styles from "./CandidateProfileContent.module.css";

const sampleExperiences = [
    {
        company: "TechCorp Vietnam",
        title: "Senior Full-stack Engineer · Tech Lead",
        period: "03/2022 – Hiện tại",
        description:
            "Dẫn dắt nhóm kỹ thuật xây dựng sản phẩm web, phối hợp cùng các nhóm sản phẩm và thiết kế.",
        outcomes: ["500.000 người dùng đồng thời", "Giảm 40% chi phí hạ tầng"],
        skills: ["Golang", "Kubernetes", "AWS EKS", "Kafka", "PostgreSQL"],
    },
    {
        company: "FinScale Asia",
        title: "Full-stack Developer",
        period: "06/2020 – 02/2022",
        description:
            "Phát triển tính năng cho nền tảng tài chính và tối ưu trải nghiệm ứng dụng web.",
        outcomes: ["Cải thiện 55% thời gian tải nội dung chính"],
        skills: ["React", "Next.js", "Redis"],
    },
    {
        company: "CloudNexus Studio",
        title: "Backend Engineer",
        period: "05/2018 – 05/2020",
        description:
            "Xây dựng API và dịch vụ backend, làm việc với hệ thống cơ sở dữ liệu quan hệ và NoSQL.",
        outcomes: [],
        skills: ["Go", "Docker", "gRPC"],
    },
];

const tabs = [
    {
        id: "experience",
        label: "Kinh nghiệm & thành tựu",
        icon: BriefcaseBusiness,
    },
    {
        id: "skills",
        label: "Kỹ năng & chứng chỉ",
        icon: GraduationCap,
    },
    {
        id: "projects",
        label: "Dự án thực chiến",
        icon: Code2,
    },
] as const;

function PersonalSkills() {
    const saved = useRows<string>("candidates/profile/skills");
    const catalog = useRows<{ name: string }>("admin/skills");
    const [draft, setDraft] = useState<string>();
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const value = draft ?? saved.rows.join(", ");
    async function save() {
        setBusy(true);
        const skills = [...new Set(value.split(",").map(item => item.trim()).filter(Boolean))];
        try {
            await api.put("/api/v1/candidates/profile/skills", skills);
            setDraft(skills.join(", "));
            setMessage("Đã lưu kỹ năng.");
        } catch { setMessage("Chưa lưu được. Mỗi hồ sơ có tối đa 50 kỹ năng."); }
        finally { setBusy(false); }
    }
    return <section className={w.form}>
        <CandidatePanelHeading title="Kỹ năng cá nhân" />
        {saved.error ? <p role="alert">{saved.error}</p> : <>
            <label>Phân cách các kỹ năng bằng dấu phẩy
                <textarea value={value} disabled={saved.loading || busy} onChange={e => { setDraft(e.target.value); setMessage(""); }} />
            </label>
            <div>{catalog.rows.filter(skill => !value.split(",").some(v => v.trim() === skill.name)).map(skill =>
                <Button key={skill.name} variant="outline" disabled={busy || saved.loading}
                    onClick={() => setDraft([value,skill.name].filter(Boolean).join(", "))}>{skill.name}</Button>)}</div>
            <Button loading={busy} disabled={saved.loading || draft === undefined} onClick={save}>Lưu kỹ năng</Button>
        </>}
        {message && <p role="status">{message}</p>}
    </section>;
}

interface CandidateProfileContentProps {
    candidateId: string;
}

function CandidateProfileContent({ candidateId }: CandidateProfileContentProps) {
    const { hash, search } = useLocation();
    const active = tabs.find((tab) => "#" + tab.id === hash) ?? tabs[0];

    return (
        <div className={styles.mainColumn}>
            <nav
                className={styles.sectionTabs}
                aria-label="Các phần hồ sơ"
            >
                {tabs.map(({ id, label, icon: Icon }) => (
                    <Link
                        key={id}
                        to={{ search, hash: "#" + id }}
                        className={id === active.id ? styles.activeTab : undefined}
                        aria-current={id === active.id ? "location" : false}
                    >
                        <Icon
                            size={17}
                            aria-hidden="true"
                        />
                        {label}
                    </Link>
                ))}
            </nav>

            <CandidatePanel
                id={active.id}
                aria-label={active.label}
            >
                {active.id === "experience" ? (
                    <>
                        <CandidatePanelHeading title="Lộ trình sự nghiệp & cột mốc" />
                        <ol className={styles.timeline}>
                            {sampleExperiences.map((experience) => (
                                <li
                                    key={experience.company}
                                    className={styles.experience}
                                >
                                    <div className={styles.experienceTop}>
                                        <div>
                                            <h3>{experience.company}</h3>
                                            <strong>{experience.title}</strong>
                                        </div>
                                        <span className={styles.period}>
                                            {experience.period}
                                        </span>
                                    </div>
                                    <p>{experience.description}</p>
                                    {experience.outcomes.length > 0 && (
                                        <ul className={styles.outcomes}>
                                            {experience.outcomes.map((outcome) => (
                                                <li key={outcome}>
                                                    <TrendingUp
                                                        size={15}
                                                        aria-hidden="true"
                                                    />
                                                    {outcome}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <ul className={styles.tags}>
                                        {experience.skills.map((skill) => (
                                            <li key={skill}>{skill}</li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ol>
                    </>
                ) : (
                    <>
                        <CandidatePortfolio
                            candidateId={candidateId}
                            skillsOnly={active.id === "skills"}
                        />
                        {active.id === "skills" && <PersonalSkills />}
                    </>
                )}
            </CandidatePanel>
        </div>
    );
}

export default CandidateProfileContent;
