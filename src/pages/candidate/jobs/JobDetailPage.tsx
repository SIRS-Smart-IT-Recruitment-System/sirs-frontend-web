import { useParams } from "react-router-dom";
import JobDetail from "../../../components/shared/jobs/job-detail/JobDetail";

export default function JobDetailPage() {
    const { id } = useParams();
    return <JobDetail key={id} />;
}
