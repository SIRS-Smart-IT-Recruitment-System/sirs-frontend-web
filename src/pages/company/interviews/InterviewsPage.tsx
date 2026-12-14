import CompanyInterviews from "../../../features/company/interviews/company-interviews/CompanyInterviews";

import Meetings from "../../../features/workflow/Meetings";
import { useRecruitment } from "../../../features/company/recruitment/recruitment-data/useRecruitment";

function InterviewsPage() {
    const { pipeline } = useRecruitment();
    return pipeline.enabled ? <CompanyInterviews /> : <Meetings />;
}

export default InterviewsPage;
