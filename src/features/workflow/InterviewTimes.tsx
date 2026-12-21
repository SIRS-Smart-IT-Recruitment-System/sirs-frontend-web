import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { interviewFields, interviewInstant, interviewRange, vietnamDateKey } from "./interviewTime";
import s from "./InterviewTimes.module.css";

const digits = (length: number) => Array.from({ length }, (_, i) => String(i).padStart(2, "0"));
const hours = digits(24);
const minutes = digits(60);
type Fields = ReturnType<typeof interviewFields>;

function TimeRow({ title, value, change, min, hideDate }: {
    title: string; value: Fields; change: (fields: Fields) => void; min: string; hideDate?: boolean;
}) {
    const label = title.toLowerCase();
    return <div className={s.row} role="group" aria-label={title}>
        <strong>{title}</strong>
        {!hideDate && <input type="date" aria-label={"Ngày " + label} required min={min} max="9999-12-31"
            value={value.day} onChange={e => change({ ...value, day: e.target.value })} />}
        <div className={s.clock}>
            <select aria-label={"Giờ " + label} required value={value.hour}
                onChange={e => change({ ...value, hour: e.target.value, minute: value.minute || "00" })}>
                <option value="" disabled>HH</option>
                {hours.map(h => <option key={h}>{h}</option>)}
            </select>
            <span aria-hidden="true">:</span>
            <select aria-label={"Phút " + label} required value={value.minute}
                onChange={e => change({ ...value, minute: e.target.value })}>
                <option value="" disabled>mm</option>
                {minutes.map(m => <option key={m}>{m}</option>)}
            </select>
        </div>
    </div>;
}

export default function InterviewTimes({ start, end, singleDay = false }: {
    start?: string; end?: string; singleDay?: boolean;
}) {
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const timer = window.setTimeout(() => setNow(Date.now()), 60000 - now % 60000);
        return () => window.clearTimeout(timer);
    }, [now]);
    const today = vietnamDateKey(now);
    const [from, setFrom] = useState(() => start ? interviewFields(start) : { day: today, hour: "", minute: "" });
    const [to, setTo] = useState(() => end ? interviewFields(end) : { day: today, hour: "", minute: "" });
    const endDay = singleDay ? from.day : to.day;
    const startValue = interviewInstant(from.day, from.hour, from.minute);
    const endValue = interviewInstant(endDay, to.hour, to.minute);
    const begin = Date.parse(startValue), finish = Date.parse(endValue);
    const duration = (finish - begin) / 60000;
    const issue = begin <= now ? "Hãy chọn giờ bắt đầu trong tương lai."
        : duration <= 0 ? "Giờ kết thúc phải sau giờ bắt đầu." : "";
    function changeStart(next: Fields) {
        if (next.day !== from.day && (!to.day || to.day === from.day || to.day < next.day)) {
            setTo({ ...to, day: next.day });
        }
        setFrom(next);
    }
    return <div className={s.times}>
        <div className={s.zone}><Clock3 size={16} aria-hidden="true" />Giờ Việt Nam (UTC+7) · 24 giờ</div>
        <TimeRow title="Bắt đầu" value={from} min={today} change={changeStart} />
        <TimeRow title="Kết thúc" value={to} min={from.day || today} change={setTo} hideDate={singleDay} />
        <input type="hidden" name="start" value={startValue} />
        <input type="hidden" name="end" value={endValue} />
        <div className={s.preview} role="status" aria-atomic="true" data-error={!!issue}>
            {startValue && endValue && <strong>{interviewRange(begin, finish)}</strong>}
            {issue || (duration > 0
                ? <span>{duration >= 60 && Math.floor(duration / 60) + " giờ "}{duration % 60 > 0 && duration % 60 + " phút"}</span>
                : "00:00 là nửa đêm, 12:00 là giữa trưa.")}
        </div>
    </div>;
}
