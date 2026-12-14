import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../../components/common";
import { getDashboardPath, ROUTES } from "../../routers/routePaths";
import api, { apiErrorMessage } from "../../services/api";
import s from "../company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import c from "../company/recruitment/recruitment-ui/Console.module.css";
import w from "./Workflow.module.css";
import { dateTime, useRows } from "./workflow";

export type Connection = { provider: "facebook"; account: string };
type Provider = Connection["provider"] | "calendar";
const labels = { facebook: "Facebook", calendar: "Google Calendar" };
const base = (p: Provider) => "/api/v1/" + (p === "calendar" ? p : "social/" + p);

export function Connect({ provider }: { provider: Provider }) {
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [connected, setConnected] = useState(false);
    useEffect(() => {
        if (provider === "calendar") api.get("/api/v1/calendar/connection")
            .then(({ data }) => setConnected(data.connected)).catch(() => setMessage("Không kiểm tra được kết nối lịch."));
    }, [provider]);
    async function start() {
        setBusy(true);
        try {
            const { data } = await api.post(base(provider) + "/authorize");
            window.location.assign(data.url);
        } catch { setMessage("Chưa kết nối được " + labels[provider] + ". Kiểm tra cấu hình dịch vụ."); setBusy(false); }
    }
    return <>
        <Button type="button" variant="outline" loading={busy} onClick={start}>
            {connected ? "Kết nối lại " : "Kết nối "}{labels[provider]}
        </Button>
        {message && <small role="alert">{message}</small>}
    </>;
}

export function IntegrationCallback() {
    const { provider = "" } = useParams();
    const started = useRef(false);
    const [params] = useState(() => new URLSearchParams(window.location.search));
    const code = params.get("code"), state = params.get("state");
    const valid = Object.hasOwn(labels, provider) && code && state;
    const [note, setNote] = useState(valid ? "Đang hoàn tất kết nối…" : "Kết nối chưa được cấp quyền.");
    useEffect(() => {
        if (started.current) return;
        started.current = true;
        window.history.replaceState(null, "", window.location.pathname);
        if (!valid) return;
        api.post(base(provider as Provider) + "/callback", { code, state })
            .then(() => setNote("Đã kết nối " + labels[provider as Provider] + "."))
            .catch(e => setNote(apiErrorMessage(e, "Không thể kết nối. Vui lòng cấp quyền lại.")));
    }, [provider, code, state, valid]);
    const dest = localStorage.getItem("role") === "INTERVIEW" ? getDashboardPath("INTERVIEW")! :
        provider === "calendar" ? ROUTES.RECRUITER.INTERVIEWS : ROUTES.RECRUITER.JOBS;
    return <main className={w.standalone}><section className={s.heading}><h1 role="status">{note}</h1>
        <Link to={dest}>Quay lại SIRS</Link></section></main>;
}

export function SocialSelection({ selected, onChange }: { selected: Connection[]; onChange: (items: Connection[]) => void }) {
    const { rows: connections, loading, error } = useRows<Connection>("social/connections");
    const rows = connections.filter(item => item.provider === "facebook");
    return <section className="wizard-review-section">
        <h3>Đăng thêm lên Facebook</h3>
        {loading ? <p>Đang tải kết nối…</p> : error ? <p role="alert">{error} Bạn vẫn có thể đăng trên SIRS.</p>
            : !rows.length ? <p>Kết nối Facebook ở trang <Link to={ROUTES.RECRUITER.JOBS} target="_blank">Quản lý tin tuyển dụng</Link> để chọn Trang đăng tin.</p>
            : rows.map(item => {
                const other = selected.filter(a => a.provider !== item.provider || a.account !== item.account);
                return <label key={item.provider + item.account} className={w.choice}>
                    <input type="checkbox" checked={other.length < selected.length}
                        onChange={e => onChange(e.target.checked ? [...other, item] : other)} />
                    {labels[item.provider]} · {item.account}
                </label>;
            })}
    </section>;
}

type Post = Connection & { job_id: string; status: string; updated_at: string; last_error?: string };
export function SocialPanel({ jobs }: { jobs: { id: string; title: string }[] }) {
    const { rows, error, reload } = useRows<Post>("social/posts");
    const [note, setNote] = useState("");
    async function retry(post: Post) {
        if (!window.confirm("Hãy kiểm tra trang đích để tránh đăng trùng. Bạn muốn thử đăng lại?")) return;
        try {
            await api.post("/api/v1/social/jobs/" + post.job_id, { connections: [{ provider: post.provider, account: post.account }] });
            reload();
        } catch { setNote("Chưa gửi lại được tin. Hãy kiểm tra kết nối."); }
    }
    return <details className={s.card}>
        <summary className={s.disclosure}>Đăng tin lên Facebook</summary>
        <div className={c.tools}>
            <Connect provider="facebook" /><Button variant="outline" onClick={reload}>Tải lại</Button>
        </div>
        {(error || note) && <p role="alert">{error || note}</p>}
        {rows.filter(post => post.provider === "facebook").map(post => <div className={c.foot} key={post.job_id + post.provider + post.account}>
            <strong>{jobs.find(j => j.id === post.job_id)?.title || post.job_id}</strong>
            <span>{labels[post.provider]} · {post.account}</span>
            <small>{dateTime(post.updated_at)}</small>
            {post.status === "FAILED" ? <Button variant="outline" onClick={() => retry(post)}>Gửi lỗi · Thử lại</Button>
                : post.status === "SENT" ? "Đã đăng" : "Đang chờ đăng"}
        </div>)}
    </details>;
}
