import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import RecruitmentDataProvider from "../features/company/recruitment/recruitment-data/RecruitmentDataProvider";
import MainLayout from "../layouts/templates/main-layout/MainLayout";
import PublicLayout from "../layouts/templates/public-layout/PublicLayout";
import AdminCompanies from "../pages/admin/companies/AdminCompanies";
import AdminDashboard from "../pages/admin/dashboard/AdminDashboard";
import AdminJobs from "../pages/admin/jobs/AdminJobs";
import AdminUsers from "../pages/admin/users/AdminUsers";
import AuthPage from "../pages/auth/AuthPage";
import SocialLoginCallback from "../pages/auth/SocialLoginCallback";
import CandidateDashboardPage from "../pages/candidate/dashboard/CandidateDashboardPage";
import GitVerificationPage from "../pages/candidate/git-verification/GitVerificationPage";
import CandidateInterviewsPage from "../pages/candidate/interviews/CandidateInterviewsPage";
import CandidateSavedJobsPage from "../pages/candidate/jobs/CandidateSavedJobsPage";
import JobDetailPage from "../pages/candidate/jobs/JobDetailPage";
import CandidateProfile from "../pages/candidate/profile/CandidateProfile";
import CandidatesPage from "../pages/company/candidates/CandidatesPage";
import DashboardPage from "../pages/company/dashboard/DashboardPage";
import InterviewsPage from "../pages/company/interviews/InterviewsPage";
import CompanyJobsPage from "../pages/company/jobs/CompanyJobsPage";
import CreateJobWizard from "../features/company/jobs/create-job-wizard/CreateJobWizard";
import CompanyProfile from "../pages/company/profile/CompanyProfile";
import HomePage from "../pages/public/HomePage";
import NotFoundPage from "../pages/public/NotFoundPage";
import PublicJobDetailPage from "../pages/public/jobs/PublicJobDetailPage";
import ProtectedRoute from "./ProtectedRoute";
import { ROLE } from "../constants/role";
import RecruiterAccessGate from "./recruiter-access/RecruiterAccessGate";
import { PUBLIC_JOB_RESULTS, ROUTES } from "./routePaths";

import CandidateApplications from "../features/candidate/applications/CandidateApplications";
import Meetings from "../features/workflow/Meetings";
import { IntegrationCallback } from "../features/workflow/Integrations";
import Skills from "../features/workflow/Skills";

function RedirectPublicJobs() {
    const { search, hash } = useLocation();

    return <Navigate to={{ ...PUBLIC_JOB_RESULTS, search, hash: hash || PUBLIC_JOB_RESULTS.hash }} replace />;
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/integrations/calendar" element={<ProtectedRoute allowedRoles={[ROLE.RECRUITER, ROLE.INTERVIEW, ROLE.CANDIDATE]}>
                <IntegrationCallback provider="calendar" />
            </ProtectedRoute>} />
            <Route path="/integrations/facebook" element={<ProtectedRoute allowedRoles={[ROLE.RECRUITER]}>
                <IntegrationCallback provider="facebook" />
            </ProtectedRoute>} />
            <Route path={ROUTES.INTERVIEWER} element={<ProtectedRoute allowedRoles={[ROLE.INTERVIEW]}>
                <Meetings interviewer />
            </ProtectedRoute>} />
            <Route element={<PublicLayout />}>
                <Route path={ROUTES.HOME} element={<HomePage />} />
                <Route path={ROUTES.LEGACY_PUBLIC_JOBS} element={<RedirectPublicJobs />} />
                <Route path={ROUTES.PUBLIC_JOB_DETAIL} element={<PublicJobDetailPage key="public" />} />
            </Route>

            <Route
                path={ROUTES.LOGIN}
                element={<AuthPage key="login" mode="login" />}
            />

            <Route
                path={ROUTES.REGISTER}
                element={<AuthPage key="register" mode="register" />}
            />

            <Route path={ROUTES.AUTH_OAUTH_CALLBACK} element={<SocialLoginCallback />} />
            <Route path="/auth/callback" element={<SocialLoginCallback />} />

            <Route
                path={ROUTES.RECRUITER.ENROLLMENT}
                element={
                    <ProtectedRoute allowedRoles={[ROLE.RECRUITER_APPLICANT, ROLE.RECRUITER]}>
                        <RecruiterAccessGate />
                    </ProtectedRoute>
                }
            />

            <Route
                element={
                    <ProtectedRoute role="candidate">
                        <MainLayout role="candidate" />
                    </ProtectedRoute>
                }
            >
                <Route path={ROUTES.CANDIDATE.APPLICATIONS} element={<CandidateApplications />} />
                <Route
                    path={ROUTES.CANDIDATE.DASHBOARD}
                    element={<CandidateDashboardPage />}
                />
                <Route
                    path={ROUTES.CANDIDATE.INTERVIEWS}
                    element={<CandidateInterviewsPage />}
                />
                <Route
                    path={ROUTES.CANDIDATE.PROFILE}
                    element={<CandidateProfile />}
                />
                <Route
                    path={ROUTES.CANDIDATE.GIT_VERIFICATION}
                    element={<GitVerificationPage />}
                />
                <Route
                    path={ROUTES.CANDIDATE.JOBS}
                    element={<CandidateSavedJobsPage />}
                />
                <Route
                    path={ROUTES.CANDIDATE.JOB_DETAIL}
                    element={<JobDetailPage />}
                />
            </Route>

            <Route
                element={
                    <ProtectedRoute role="company">
                        <RecruiterAccessGate>
                            <MainLayout role="company" />
                        </RecruiterAccessGate>
                    </ProtectedRoute>
                }
            >
                <Route
                    path={ROUTES.RECRUITER.JOBS}
                    element={<CompanyJobsPage />}
                />
                <Route
                    path={ROUTES.RECRUITER.JOB_CREATE}
                    element={<CreateJobWizard />}
                />
                <Route
                    path={ROUTES.RECRUITER.PROFILE}
                    element={<CompanyProfile />}
                />

                <Route element={<RecruitmentDataProvider />}>
                    <Route
                        path={ROUTES.RECRUITER.CANDIDATES}
                        element={<CandidatesPage />}
                    />
                    <Route
                        path={ROUTES.RECRUITER.INTERVIEWS}
                        element={<InterviewsPage />}
                    />
                    <Route
                        path={ROUTES.RECRUITER.DASHBOARD}
                        element={<DashboardPage />}
                    />
                </Route>
            </Route>

            <Route
                element={
                    <ProtectedRoute role="admin">
                        <MainLayout role="admin" />
                    </ProtectedRoute>
                }
            >
                <Route path={ROUTES.ADMIN.SKILLS} element={<Skills />} />
                <Route
                    path={ROUTES.ADMIN.DASHBOARD}
                    element={<AdminDashboard />}
                />
                <Route
                    path={ROUTES.ADMIN.COMPANIES}
                    element={<AdminCompanies />}
                />
                <Route
                    path={ROUTES.ADMIN.USERS}
                    element={<AdminUsers />}
                />
                <Route
                    path={ROUTES.ADMIN.JOBS}
                    element={<AdminJobs />}
                />
            </Route>

            <Route
                path={ROUTES.NOT_FOUND}
                element={<NotFoundPage />}
            />
        </Routes>
    );
}

export default AppRoutes;
