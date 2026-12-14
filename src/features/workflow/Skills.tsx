import { useState } from "react";
import { Button } from "../../components/common";
import api from "../../services/api";
import { useRows } from "./workflow";
import s from "../company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import c from "../company/recruitment/recruitment-ui/Console.module.css";
import w from "./Workflow.module.css";

interface Skill { id: string; name: string; active: boolean }

export default function Skills() {
    const { rows, error, loading, reload } = useRows<Skill>("admin/skills");
    const [edit, setEdit] = useState<Skill>();
    const [name, setName] = useState("");
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState(false);
    async function save(value: string, item?: Skill) {
        if (busy || !value.trim()) return;
        setNotice("");
        setBusy(true);
        try {
            const body = { name: value.trim(), active: item?.active ?? true };
            if (item) await api.put("/api/v1/admin/skills/" + item.id, body);
            else await api.post("/api/v1/admin/skills", body);
            setEdit(undefined);
            setName("");
            reload();
        } catch { setNotice("Không lưu được. Hãy kiểm tra tên kỹ năng có trùng hay không."); }
        finally { setBusy(false); }
    }
    return <main className={s.page}>
        <header className={s.heading}><h1>Danh mục kỹ năng</h1></header>
        <section className={c.ledger}>
            <form className={c.body} onSubmit={event => { event.preventDefault(); void save(name, edit); }}>
                <label htmlFor="skill">Kỹ năng hoặc công nghệ</label>
                <div className={c.tools}>
                    <input id="skill" required maxLength={100} value={name} onChange={e => setName(e.target.value)} />
                    <Button loading={busy}>{edit ? "Lưu tên" : "Thêm kỹ năng"}</Button>
                    {edit && <Button type="button" variant="outline" onClick={() => { setEdit(undefined); setName(""); }}>Hủy</Button>}
                </div>
                {(notice || error) && <p className={w.error} role="alert">{notice || error}</p>}
            </form>
            {!loading && !error && !rows.length && <p className={c.body}>Chưa có kỹ năng nào trong danh mục.</p>}
            {rows.map(skill => <div className={c.foot} key={skill.id}>
                <strong>{skill.name}</strong><small>{skill.active ? "Đang sử dụng" : "Đã ẩn"}</small>
                <div className={c.tools}>
                    <Button variant="outline" onClick={() => { setEdit(skill); setName(skill.name); document.getElementById("skill")?.focus(); }}>Đổi tên</Button>
                    <Button variant="outline" disabled={busy} onClick={() => save(skill.name, { ...skill, active: !skill.active })}>
                        {skill.active ? "Vô hiệu hóa" : "Kích hoạt"}
                    </Button>
                </div>
            </div>)}
        </section>
    </main>;
}
