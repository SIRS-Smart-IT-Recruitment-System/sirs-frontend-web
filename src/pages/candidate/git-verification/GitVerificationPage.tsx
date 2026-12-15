import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import Button from "../../../components/common/button/Button";
import Spinner from "../../../components/common/spinner/Spinner";
import Toast from "../../../components/common/toast/Toast";
import GitVerificationHero from "../../../features/candidate/git-verification/git-verification-hero/GitVerificationHero";
import GithubConnection from "../../../features/candidate/git-verification/github-connection/GithubConnection";
import {
    OAUTH_STATE_KEY,
    isWebOrigin,
} from "../../../features/candidate/git-verification/github-oauth/githubOAuth";
import RepositorySelection from "../../../features/candidate/git-verification/repository-selection/RepositorySelection";
import VerificationReport from "../../../features/candidate/git-verification/verification-report/VerificationReport";
import VerificationStepper from "../../../features/candidate/git-verification/verification-stepper/VerificationStepper";
import type { CandidateAccount } from "../../../layouts/templates/main-layout/useCandidateAccount";
import { ROUTES } from "../../../routers/routePaths";
import { gitAnalysisService } from "../../../services/gitAnalysisService";
import type {
    GitAnalysisStatus,
    GithubAccount,
    GithubRepository,
    GitVerificationReport,
} from "../../../services/gitAnalysisService";
import type { GitVerificationStep } from "../../../types/gitVerificationTypes";
import styles from "./GitVerificationPage.module.css";

type GitPageData = GitAnalysisStatus & {
    error?: string;
    justConnected?: boolean;
};

type PendingReport = { id: string; paused: boolean };

function errorMessage(error: unknown, fallback: string) {
    if (isAxiosError<{ message?: string }>(error)) {
        const message = error.response?.data?.message;
        if (typeof message === "string" && message.trim()) return message;
    }
    if (error instanceof Error && !isAxiosError(error)) return error.message;
    return fallback;
}

async function exchangeGithubAuthorization(candidateId: string, code: string, state: string) {
    const result = await gitAnalysisService.handleOAuthCallback(candidateId, code, state);
    if (!result?.account) throw new Error("Phản hồi kết nối GitHub không đầy đủ.");
    return { account: result.account, repositories: result.repositories ?? [] };
}

async function loadGitPage(candidateId: string): Promise<GitPageData> {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const oauthError = url.searchParams.get("error");
    let expectedState: string | null = null;
    if (code || oauthError) {
        for (const key of ["code", "state", "error", "error_description", "error_uri"]) {
            url.searchParams.delete(key);
        }
        window.history.replaceState(window.history.state, "", url);
        expectedState = sessionStorage.getItem(OAUTH_STATE_KEY);
        if (state && state === expectedState) sessionStorage.removeItem(OAUTH_STATE_KEY);
    }

    let error: string | undefined;
    if ((code || oauthError) && (!state || state !== expectedState)) {
        error = "Phiên ủy quyền GitHub không hợp lệ. Vui lòng bắt đầu kết nối lại.";
    } else if (oauthError) {
        error = "Bạn chưa cấp quyền GitHub. Bạn có thể thử kết nối lại.";
    } else if (code && state) {
        try {
            const result = await exchangeGithubAuthorization(candidateId, code, state);
            return {
                ...result,
                report: null,
                justConnected: true,
            };
        } catch (err: unknown) {
            error = errorMessage(err, "Ủy quyền GitHub thất bại. Vui lòng kết nối lại.");
        }
    }

    try {
        const status = await gitAnalysisService.getStatus(candidateId);
        const repositories = status?.account
            ? await gitAnalysisService.getRepositories(candidateId).catch(() => status.repositories)
            : status?.repositories;
        return {
            account: status?.account ?? null,
            repositories: repositories ?? [],
            report: status?.report ?? null,
            error,
        };
    } catch (cause) {
        const missing = isAxiosError(cause) && cause.response?.status === 404;
        return {
            account: null,
            repositories: [],
            report: null,
            error: error ?? (
                missing ? undefined : errorMessage(cause, "Không thể tải trạng thái kết nối GitHub.")
            ),
        };
    }
}

export default function GitVerificationPage() {
    const {
        profile,
        loading: isLoadingProfile,
        error: profileError,
        retry: retryProfile,
    } = useOutletContext<CandidateAccount>();
    const candidateId = profile?.candidateId;
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [connectNotice, setConnectNotice] = useState<string | null>(null);
    const authorizationRequest = useRef<AbortController | null>(null);

    // Current Stepper Step
    const [currentStep, setCurrentStep] = useState<GitVerificationStep>("connect");

    // GitHub account state
    const [account, setAccount] = useState<GithubAccount | null>(null);

    // Repositories & Report state
    const [repos, setRepos] = useState<GithubRepository[]>([]);
    const [selectedRepoIds, setSelectedRepoIds] = useState<string[]>([]);
    const [searchKeyword, setSearchKeyword] = useState("");
    const [selectedLanguageFilter, setSelectedLanguageFilter] = useState<string>("ALL");
    const [report, setReport] = useState<GitVerificationReport | null>(null);
    const [pendingReport, setPendingReport] = useState<PendingReport | null>(null);

    const showCompletedReport = useCallback((completed: GitVerificationReport) => {
        const evaluated = new Map((completed.evaluatedRepositories ?? []).map((repo) => [repo.id, repo]));
        setRepos((current) => current.map(
            (repo) => evaluated.get(repo.id) ?? { ...repo, isSelected: false }
        ));
        setReport(completed);
        setPendingReport(null);
        setSuccessMessage("Phân tích và chấm điểm hoàn tất.");
        setCurrentStep("report");
    }, []);

    const initialLoad = useRef<Promise<GitPageData> | null>(null);

    useEffect(() => {
        if (!candidateId) return;
        let active = true;
        // React Strict Mode can re-run the effect while the one-use OAuth code is being exchanged.
        initialLoad.current ??= loadGitPage(candidateId);
        void initialLoad.current
            .then((data) => {
                if (!active) return;
                setAccount(data.account);
                setRepos(data.repositories);
                setSelectedRepoIds(
                    data.repositories
                        .filter((repo) => repo.isSelected)
                        .map((repo) => repo.id)
                );
                const completedReport = data.report?.status === "COMPLETED" ? data.report : null;
                setReport(completedReport);
                if (!data.error && (data.report?.status === "PENDING" || data.report?.status === "PROCESSING")) {
                    setPendingReport({ id: data.report.id, paused: false });
                }
                setCurrentStep(completedReport && !data.error ? "report" : "connect");
                setError(data.error ?? null);
                if (data.justConnected) {
                    setSuccessMessage(
                        "Đã kết nối GitHub. Bạn có thể chọn từ 1 đến 5 repository để phân tích."
                    );
                }
            })
            .catch((err: unknown) => {
                if (active)
                    setError(
                        errorMessage(err, "Không thể tải hồ sơ Git. Vui lòng thử lại.")
                    );
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => {
            active = false;
        };
    }, [candidateId]);

    useEffect(() => {
        if (!candidateId || !pendingReport || pendingReport.paused) return;

        const controller = new AbortController();
        const deadline = Date.now() + 30_000;
        const profileId = candidateId;
        const reportId = pendingReport.id;
        let timer: number;

        async function checkReport() {
            try {
                const data = await gitAnalysisService.getStatus(profileId, controller.signal);
                if (controller.signal.aborted) return;
                if (data?.report?.id === reportId) {
                    if (data.report.status === "COMPLETED") {
                        showCompletedReport(data.report);
                        return;
                    }
                    if (data.report.status === "FAILED") {
                        setPendingReport(null);
                        setError("Phân tích Git thất bại. Vui lòng thử lại.");
                        return;
                    }
                }
            } catch (cause) {
                if (controller.signal.aborted) return;
                setError(errorMessage(cause, "Không thể kiểm tra báo cáo Git. Vui lòng thử lại."));
                setPendingReport({ id: reportId, paused: true });
                return;
            }

            if (Date.now() < deadline) {
                timer = window.setTimeout(checkReport, 2000);
            } else {
                setPendingReport({ id: reportId, paused: true });
            }
        }

        timer = window.setTimeout(checkReport, 2000);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [candidateId, pendingReport, showCompletedReport]);

    const isConnected = account !== null;

    useEffect(() => () => authorizationRequest.current?.abort(), []);

    const dismissConnectNotice = useCallback(() => setConnectNotice(null), []);

    const handleConnectOAuth = async () => {
        if (isSyncing || authorizationRequest.current) return;
        setError(null);
        setConnectNotice(null);
        setSuccessMessage(null);
        setIsSyncing(true);
        const request = new AbortController();
        authorizationRequest.current = request;

        try {
            sessionStorage.removeItem(OAUTH_STATE_KEY);
            const { authorizeUrl } = await gitAnalysisService.getOAuthAuthorizeUrl(request.signal);
            if (request.signal.aborted) return;

            const target = URL.canParse(authorizeUrl) ? new URL(authorizeUrl) : null;
            const state = target?.searchParams.get("state");
            if (target?.origin !== "https://github.com" ||
                target.pathname !== "/login/oauth/authorize" || !state) {
                throw new Error("Không nhận được URL ủy quyền GitHub hợp lệ.");
            }

            const redirectUri = target.searchParams.get("redirect_uri");
            const redirect = redirectUri && URL.canParse(redirectUri) ? new URL(redirectUri) : null;
            if (!redirect || !isWebOrigin(redirect.origin) ||
                redirect.pathname.replace(/\/$/, "") !== ROUTES.CANDIDATE.GIT_VERIFICATION) {
                throw new Error("Máy chủ chưa cấu hình đúng địa chỉ nhận kết quả GitHub.");
            }
            if (redirect.origin !== window.location.origin) {
                setConnectNotice(`Mở SIRS tại ${redirect.origin} để kết nối GitHub.`);
                return;
            }

            sessionStorage.setItem(OAUTH_STATE_KEY, state);
            window.location.assign(target.href);
        } catch (cause) {
            if (!request.signal.aborted) {
                setError(errorMessage(cause, "Không thể khởi tạo kết nối GitHub."));
            }
        } finally {
            if (authorizationRequest.current === request) authorizationRequest.current = null;
            if (!request.signal.aborted) setIsSyncing(false);
        }
    };

    const handleSyncRepos = async () => {
        if (!candidateId) return;
        setIsSyncing(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const syncedRepos = await gitAnalysisService.syncRepositories(candidateId);
            const availableIds = new Set(syncedRepos.map((repo) => repo.id));
            setRepos(syncedRepos);
            setSelectedRepoIds((selected) => selected.filter((id) => availableIds.has(id)));
            setSuccessMessage("Đã đồng bộ danh sách repository mới nhất từ GitHub.");
        } catch (err: unknown) {
            setError(errorMessage(err, "Đồng bộ thất bại. Vui lòng thử lại."));
        } finally {
            setIsSyncing(false);
        }
    };

    const handleDisconnect = async () => {
        if (isSyncing || isAnalyzing) return;
        if (
            !window.confirm(
                "Huỷ kết nối GitHub sẽ xoá lịch sử phân tích của bạn. Các bản báo cáo đã lưu trong hồ sơ ứng tuyển vẫn được giữ lại. Bạn có muốn tiếp tục?"
            )
        ) {
            return;
        }

        setIsSyncing(true);
        setError(null);
        setSuccessMessage(null);
        try {
            await gitAnalysisService.disconnectGithub();
            setAccount(null);
            setRepos([]);
            setSelectedRepoIds([]);
            setSearchKeyword("");
            setSelectedLanguageFilter("ALL");
            setReport(null);
            setPendingReport(null);
            sessionStorage.removeItem(OAUTH_STATE_KEY);
            setCurrentStep("connect");
            setSuccessMessage(
                "Đã huỷ kết nối GitHub. Bạn có thể kết nối lại bất cứ lúc nào."
            );
        } catch (err: unknown) {
            setError(errorMessage(err, "Huỷ kết nối thất bại. Vui lòng thử lại."));
        } finally {
            setIsSyncing(false);
        }
    };

    const toggleSelectRepo = (repoId: string) => {
        if (isAnalyzing) return;
        setError(null);
        if (selectedRepoIds.includes(repoId)) {
            setSelectedRepoIds(selectedRepoIds.filter((id) => id !== repoId));
        } else if (selectedRepoIds.length < 5) {
            setSelectedRepoIds([...selectedRepoIds, repoId]);
        } else {
            setError("Bạn chỉ được chọn tối đa 5 repository.");
        }
    };

    function changeStep(step: GitVerificationStep) {
        if (step === "select" && !isConnected) {
            setError("Liên kết GitHub ở bước 1 để chọn repository.");
            return;
        }
        if (step === "select" && repos.length === 0) {
            setError("Chưa có repository để chọn. Hãy đồng bộ danh sách từ GitHub.");
            return;
        }
        if (step === "report" && !report) {
            setError("Chọn repository và chạy phân tích để xem báo cáo.");
            return;
        }
        setError(null);
        setCurrentStep(step);
    }

    const handleAnalyze = async () => {
        if (!candidateId || isAnalyzing || isSyncing || pendingReport)
            return;
        if (selectedRepoIds.length === 0) {
            setError("Chọn ít nhất một repository trước khi phân tích.");
            return;
        }

        setIsAnalyzing(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const selected = await gitAnalysisService.selectRepositories(candidateId, selectedRepoIds);
            const updated = new Map(selected.map((repo) => [repo.id, repo]));
            const selectedIds = new Set(selectedRepoIds);
            setRepos((current) => current.map((repo) =>
                updated.get(repo.id) ?? { ...repo, isSelected: selectedIds.has(repo.id) }
            ));
            const reportData = await gitAnalysisService.analyzeGit(
                candidateId,
                selectedRepoIds
            );
            if (reportData.status === "FAILED") {
                setError("Phân tích Git thất bại. Vui lòng thử lại.");
                return;
            }
            if (reportData.status !== "COMPLETED") {
                setPendingReport({ id: reportData.id, paused: false });
                return;
            }
            showCompletedReport(reportData);
        } catch (err: unknown) {
            setError(
                errorMessage(err, "Có lỗi trong quá trình phân tích. Vui lòng thử lại.")
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (isLoadingProfile || (candidateId && isLoading) || isAnalyzing) {
        return (
            <>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        minHeight: "65vh",
                    }}
                >
                    <Spinner size="lg" />
                </div>
            </>
        );
    }

    if (!candidateId) {
        return (
            <div className={styles.page}>
                <GitVerificationHero />
                <div
                    className={styles.alertError}
                    role="alert"
                >
                    <AlertCircle size={18} />
                    <span>{profileError || "Hãy tạo hồ sơ ứng viên trước khi kết nối GitHub."}</span>
                </div>
                <div>
                    {profileError ? (
                        <Button
                            variant="outline"
                            onClick={retryProfile}
                        >
                            Tải lại hồ sơ
                        </Button>
                    ) : (
                        <Link to={ROUTES.CANDIDATE.PROFILE}>Mở hồ sơ cá nhân</Link>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <GitVerificationHero />
            <VerificationStepper
                currentStep={currentStep}
                isConnected={isConnected}
                selectedCount={selectedRepoIds.length}
                hasReport={Boolean(report)}
                onStepChange={changeStep}
            />

            {error && (
                <div
                    className={styles.alertError}
                    role="alert"
                >
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}
            {successMessage && (
                <div className={styles.alertSuccess}>
                    <CheckCircle2 size={18} />
                    <span>{successMessage}</span>
                </div>
            )}

            {pendingReport && (
                <div className={styles.pendingReport} role="status">
                    <span>
                        {pendingReport.paused
                            ? "Báo cáo Git đang chờ cập nhật."
                            : "Báo cáo Git đang được xử lý…"}
                    </span>
                    {pendingReport.paused && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setError(null);
                                setPendingReport({ id: pendingReport.id, paused: false });
                            }}
                        >
                            Kiểm tra kết quả
                        </Button>
                    )}
                </div>
            )}

            {connectNotice && (
                <Toast message={connectNotice} type="info" onClose={dismissConnectNotice} />
            )}

            {currentStep === "connect" && (
                <GithubConnection
                    account={account}
                    repos={repos}
                    isConnected={isConnected}
                    isSyncing={isSyncing}
                    canConnect={Boolean(candidateId)}
                    onConnect={handleConnectOAuth}
                    onSync={handleSyncRepos}
                    onDisconnect={handleDisconnect}
                    onSelectRepositories={() => changeStep("select")}
                />
            )}
            {currentStep === "select" && (
                <RepositorySelection
                    repos={repos}
                    selectedRepoIds={selectedRepoIds}
                    searchKeyword={searchKeyword}
                    selectedLanguageFilter={selectedLanguageFilter}
                    isSyncing={isSyncing || Boolean(pendingReport)}
                    onSearchChange={setSearchKeyword}
                    onLanguageChange={setSelectedLanguageFilter}
                    onToggleRepo={toggleSelectRepo}
                    onAnalyze={handleAnalyze}
                />
            )}
            {currentStep === "report" && report && (
                <VerificationReport
                    report={report}
                    candidateName={profile?.name}
                    githubUsername={account?.githubUsername}
                    isSyncing={isSyncing}
                    onBack={() => setCurrentStep("select")}
                    onDisconnect={handleDisconnect}
                />
            )}
        </div>
    );
}
