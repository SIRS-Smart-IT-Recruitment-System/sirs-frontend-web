import { Routes, Route, Navigate } from "react-router-dom";
import { getDashboardPath, ROUTES } from "./routePaths";
import AuthPage from "../pages/auth-page/AuthPage.tsx";
import SocialLoginCallback from "../features/auth/social-login/SocialLoginCallback";
import CompanyProfile from "../pages/profile-pages/company-profile/CompanyProfile.tsx";
import CandidateProfile from "../pages/profile-pages/candidate-profile/CandidateProfile.tsx";
import GitVerificationPage from "../pages/git-page/GitVerificationPage.tsx";
<<<<<<< HEAD
import AdminDashboard from "../pages/admin/dashboard/AdminDashboard.tsx";
import AdminCompanies from "../pages/admin/companies/AdminCompanies.tsx";
import AdminUsers from "../pages/admin/users/AdminUsers.tsx";
import AdminJobs from "../pages/admin/jobs/AdminJobs.tsx";
import JobSearchPage from "../pages/jobs/job-search/JobSearchPage.tsx";
import JobDetailPage from "../pages/jobs/job-detail/JobDetailPage.tsx";
import { ROLE } from "../constants/role.ts";
=======
import MainLayout from "../layouts/templates/main-layout/MainLayout";
import PublicLayout from "../layouts/templates/public-layout/PublicLayout";
import PublicJobsPage from "../pages/public/jobs/PublicJobsPage";
import CandidateDashboardPage from "../pages/candidate/dashboard/CandidateDashboardPage";
import CandidateInterviewsPage from "../pages/candidate/interviews/CandidateInterviewsPage";
>>>>>>> origin/master
import ProtectedRoute from "./ProtectedRoute.tsx";
import JobSearchPage from "../pages/candidate/jobs/JobSearchPage";
import JobDetailPage from "../pages/candidate/jobs/JobDetailPage";
import CompanyJobsPage from "../pages/company/jobs/CompanyJobsPage";

import RecruitmentDataProvider from "../features/recruitment/shared/recruitment-data/RecruitmentDataProvider";
import CandidatesPage from "../pages/company/candidates/CandidatesPage";
import InterviewsPage from "../pages/company/interviews/InterviewsPage";
import DashboardPage from "../pages/company/dashboard/DashboardPage";

function NotFoundPage() {
    return (
        <div style={{ padding: "40px", textAlign: "center" }}>
            <h1>404</h1>
            <p>Trang bạn đang tìm kiếm không tồn tại.</p>
        </div>
    );
}

function HomePage() {
    const dashboard = localStorage.getItem("accessToken")
        ? getDashboardPath(localStorage.getItem("role"))
        : undefined;

    return dashboard ? <Navigate to={dashboard} replace /> : <PublicJobsPage />;
}

function AppRoutes() {
    return (
        <Routes>
            <Route element={<PublicLayout />}>
                <Route path={ROUTES.HOME} element={<HomePage />} />
                <Route path={ROUTES.PUBLIC_JOBS} element={<PublicJobsPage />} />
                <Route path={ROUTES.PUBLIC_JOB_DETAIL} element={<JobDetailPage key="public" publicView />} />
            </Route>

            <Route
                path={ROUTES.LOGIN}
                element={<AuthPage key="login" mode="login" />}
            />

            <Route
                path={ROUTES.REGISTER}
                element={<AuthPage key="register" mode="register" />}
            />

<<<<<<< HEAD
            <Route
                path={ROUTES.CANDIDATE.JOBS}
                element={
                    <ProtectedRoute>
                        <JobSearchPage />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.CANDIDATE.JOB_DETAIL}
                element={
                    <ProtectedRoute>
                        <JobDetailPage />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.CANDIDATE.PROFILE}
                element={
                    <ProtectedRoute>
                        <CandidateProfile />
                    </ProtectedRoute>
                }
            />
=======
            <Route path={ROUTES.AUTH_OAUTH_CALLBACK} element={<SocialLoginCallback />} />
>>>>>>> origin/master

            <Route
                element={
                    <ProtectedRoute role="candidate">
                        <MainLayout role="candidate" />
                    </ProtectedRoute>
                }
            >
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
                    element={<JobSearchPage />}
                />
                <Route
                    path={ROUTES.CANDIDATE.JOB_DETAIL}
                    element={<JobDetailPage />}
                />
            </Route>

            <Route
                element={
                    <ProtectedRoute role="company">
                        <MainLayout role="company" />
                    </ProtectedRoute>
                }
            >
                <Route
                    path={ROUTES.RECRUITER.JOBS}
                    element={<CompanyJobsPage />}
                />
                <Route
                    path={ROUTES.RECRUITER.JOB_CREATE}
                    element={<CompanyJobsPage />}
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
                path={ROUTES.ADMIN.DASHBOARD}
                element={
                    <ProtectedRoute allowedRoles={[ROLE.ADMIN]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.ADMIN.COMPANIES}
                element={
                    <ProtectedRoute allowedRoles={[ROLE.ADMIN]}>
                        <AdminCompanies />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.ADMIN.USERS}
                element={
                    <ProtectedRoute allowedRoles={[ROLE.ADMIN]}>
                        <AdminUsers />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.ADMIN.JOBS}
                element={
                    <ProtectedRoute allowedRoles={[ROLE.ADMIN]}>
                        <AdminJobs />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.NOT_FOUND}
                element={<NotFoundPage />}
            />
        </Routes>
    );
}

export default AppRoutes;
