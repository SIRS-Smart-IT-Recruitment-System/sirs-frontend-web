import { useState, type FormEvent } from "react";
import Button from "../../../../components/common/button/Button";
import Input from "../../../../components/common/input/Input";
import ProfileFeedback from "../../../../components/shared/profile/profile-feedback/ProfileFeedback";
import ui from "../../recruitment/recruitment-ui/RecruitmentUI.module.css";
import styles from "./RecruiterContact.module.css";

interface ContactDraft {
    name: string;
    position: string;
    email: string;
    phone: string;
}

function readDraft(key: string): ContactDraft | null {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (data && typeof data.name === "string" && typeof data.position === "string" &&
            typeof data.email === "string" && typeof data.phone === "string") return data;
    } catch {
        // A disabled storage area or an older draft still allows entering the form.
    }
    return null;
}

export default function RecruiterContact() {
    const account = localStorage.getItem("accountEmail")?.trim();
    return (
        <>
            <header className={ui.heading}><h1>Thông tin cá nhân</h1></header>
            {account ? <ContactForm key={account} account={account} /> :
                <ProfileFeedback variant="error">Hãy đăng nhập lại để lưu bản nháp theo tài khoản của bạn.</ProfileFeedback>}
        </>
    );
}

function ContactForm({ account }: { account: string }) {
    const key = `sirs:recruiter:contact:${account.toLowerCase()}`;
    const [saved, setSaved] = useState(() => readDraft(key));
    const [draft, setDraft] = useState<ContactDraft>(saved ?? { name: "", position: "", email: account, phone: "" });
    const [editing, setEditing] = useState(!saved);
    const [error, setError] = useState("");
    const [justSaved, setJustSaved] = useState(false);

    function change(field: keyof ContactDraft, value: string) {
        setDraft(previous => ({ ...previous, [field]: value }));
        setError("");
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const value = {
            name: draft.name.trim(), position: draft.position.trim(),
            email: draft.email.trim(), phone: draft.phone.trim(),
        };
        if (!value.name) {
            setError("Vui lòng nhập họ và tên.");
            return;
        }
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            setError("Trình duyệt chưa lưu được bản nháp. Hãy kiểm tra quyền lưu trữ rồi thử lại.");
            return;
        }
        setSaved(value);
        setEditing(false);
        setJustSaved(true);
    }

    return (
        <section className={styles.card}>
            <h2>Thông tin liên hệ</h2>
            <p className={styles.note}>Bản nháp trên thiết bị này · Chỉ lưu trong trình duyệt cho tài khoản {account}. Dịch vụ hồ sơ hiện chưa hỗ trợ đồng bộ phần này.</p>
            {editing ? (
                <form onSubmit={submit} className={styles.grid}>
                    <Input label="Họ và tên *" autoComplete="name" required value={draft.name} onChange={e => change("name", e.target.value)} />
                    <Input label="Chức danh" autoComplete="organization-title" value={draft.position} onChange={e => change("position", e.target.value)} />
                    <Input label="Email liên hệ" type="email" autoComplete="email" value={draft.email} onChange={e => change("email", e.target.value)} />
                    <Input label="Số điện thoại" inputMode="tel" autoComplete="tel" value={draft.phone} onChange={e => change("phone", e.target.value)} />
                    {error && <div className={styles.full}><ProfileFeedback variant="error">{error}</ProfileFeedback></div>}
                    <div className={`${styles.full} ${ui.actions}`}>
                        <Button type="submit">Lưu bản nháp</Button>
                        {saved && <Button type="button" variant="outline" onClick={() => setEditing(false)}>Hủy</Button>}
                    </div>
                </form>
            ) : saved && (
                <>
                    <dl className={styles.grid}>
                        <div><dt>Họ và tên</dt><dd>{saved.name}</dd></div>
                        <div><dt>Chức danh</dt><dd>{saved.position || "Chưa nhập"}</dd></div>
                        <div><dt>Email liên hệ</dt><dd>{saved.email || "Chưa nhập"}</dd></div>
                        <div><dt>Số điện thoại</dt><dd>{saved.phone || "Chưa nhập"}</dd></div>
                    </dl>
                    {justSaved && <ProfileFeedback variant="success">Đã lưu bản nháp trên thiết bị này.</ProfileFeedback>}
                    <Button variant="outline" onClick={() => {
                        setDraft(saved);
                        setError("");
                        setJustSaved(false);
                        setEditing(true);
                    }}>Chỉnh sửa thông tin cá nhân</Button>
                </>
            )}
        </section>
    );
}
