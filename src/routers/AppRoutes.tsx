import { Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "./routePaths";
import AuthPage from "../pages/auth-page/AuthPage.tsx";
import CompanyProfile from "../pages/profile-pages/company-profile/CompanyProfile.tsx";
import CandidateProfile from "../pages/profile-pages/candidate-profile/CandidateProfile.tsx";
import GitVerificationPage from "../pages/git-page/GitVerificationPage.tsx";
import AdminDashboard from "../pages/admin/dashboard/AdminDashboard.tsx";
import AdminCompanies from "../pages/admin/companies/AdminCompanies.tsx";
import AdminUsers from "../pages/admin/users/AdminUsers.tsx";
import AdminJobs from "../pages/admin/jobs/AdminJobs.tsx";
import JobSearchPage from "../pages/jobs/job-search/JobSearchPage.tsx";
import JobDetailPage from "../pages/jobs/job-detail/JobDetailPage.tsx";
import { ROLE } from "../constants/role.ts";
import ProtectedRoute from "./ProtectedRoute.tsx";

function NotFoundPage() {
    return (
        <div style={{ padding: "40px", textAlign: "center" }}>
            <h1>404</h1>
            <p>Trang bạn đang tìm kiếm không tồn tại.</p>
        </div>
    );
}

function AppRoutes() {
    return (
        <Routes>
            <Route
                path={ROUTES.HOME}
                element={<Navigate to={ROUTES.LOGIN} replace />}
            />

            <Route
                path={ROUTES.LOGIN}
                element={<AuthPage />}
            />

            <Route
                path={ROUTES.REGISTER}
                element={<AuthPage />}
            />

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

            <Route
                path={ROUTES.CANDIDATE.GIT_VERIFICATION}
                element={
                    <ProtectedRoute>
                        <GitVerificationPage />
                    </ProtectedRoute>
                }
            />

            <Route
                path={ROUTES.RECRUITER.PROFILE}
                element={
                    <ProtectedRoute>
                        <CompanyProfile />
                    </ProtectedRoute>
                }
            />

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
