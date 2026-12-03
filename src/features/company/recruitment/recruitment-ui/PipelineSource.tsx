import { useRecruitment } from "../recruitment-data/useRecruitment";
import s from "./RecruitmentUI.module.css";

export default function PipelineSource() {
    const { pipeline, setPreviewEnabled } = useRecruitment();
    return <div className={s.notice}>
        <span>{pipeline.enabled
            ? "Đơn ứng tuyển và kết quả đánh giá minh họa · Thay đổi lưu trong phiên."
            : "Chưa kết nối dịch vụ đơn ứng tuyển và kết quả đánh giá."}</span>
        <button type="button" className={s.textButton} onClick={() => setPreviewEnabled(!pipeline.enabled)}>
            {pipeline.enabled ? "Đóng minh họa" : "Mở dữ liệu minh họa"}
        </button>
    </div>;
}
