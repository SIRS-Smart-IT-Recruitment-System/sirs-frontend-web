import { skillSummary, type Skills } from "./insights";
import s from "./Workflow.module.css";

export default function SkillMatch({ skills }: { skills?: Skills | null }) {
    if (!skills?.required?.length || !Array.isArray(skills.matched)) return null;
    const missing = skills.required.filter(skill => !skills.matched.includes(skill));
    return <div className={s.evidence}>
        <strong>Khớp {skillSummary(skills)}</strong>
        {skills.matched.length > 0 && <p>Đã khai báo · {skills.matched.join(", ")}</p>}
        {missing.length > 0 && <p>Chưa khai báo · {missing.join(", ")}</p>}
        <small>Đối chiếu tên kỹ năng trong hồ sơ với yêu cầu của tin tuyển dụng.</small>
    </div>;
}
