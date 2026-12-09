import { Button } from "../../../../components/common";
import { useRecruitment } from "../recruitment-data/useRecruitment";

export default function PipelineSource() {
    const { pipeline, setPreviewEnabled } = useRecruitment();
    return (
        <Button
            type="button"
            variant={pipeline.enabled ? "primary" : "outline"}
            aria-pressed={pipeline.enabled}
            onClick={() => setPreviewEnabled(!pipeline.enabled)}
        >
            Chế độ thử nghiệm
        </Button>
    );
}
