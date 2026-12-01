import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import Spinner from "../../components/common/spinner/Spinner";
import GitVerificationHero from "../../features/git-verification/git-verification-hero/GitVerificationHero";
import GithubConnection from "../../features/git-verification/github-connection/GithubConnection";
import RepositorySelection from "../../features/git-verification/repository-selection/RepositorySelection";
import VerificationReport from "../../features/git-verification/verification-report/VerificationReport";
import VerificationStepper from "../../features/git-verification/verification-stepper/VerificationStepper";
import { getCandidateProfile } from "../../services/candidateProfileService";
import { gitAnalysisService } from "../../services/gitAnalysisService";
import type {
    GitAnalysisStatus,
    GithubAccount,
    GithubRepository,
    GitVerificationReport,
} from "../../services/gitAnalysisService";
import type { GitVerificationStep } from "../../types/gitVerificationTypes";
import styles from "./GitVerificationPage.module.css";

type GitPageData = GitAnalysisStatus & {
    candidateId: string;
    error?: string;
    justConnected?: boolean;
};

const OAUTH_STATE_KEY = "sirs.github.oauthState";

function errorMessage(error: unknown, fallback: string) {
    if (isAxiosError<{ message?: string }>(error)) {
        if (error.response?.status === 401)
            return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
        return error.response?.data?.message || fallback;
    }
    return fallback;
}

async function loadGitPage(): Promise<GitPageData> {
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

    const profile = await getCandidateProfile();
    const candidateId = profile?.candidateId;
    if (!candidateId) throw new Error("Không tìm thấy hồ sơ ứng viên.");

    let error: string | undefined;
    if ((code || oauthError) && (!state || state !== expectedState)) {
        error = "Phiên ủy quyền GitHub không hợp lệ. Vui lòng bắt đầu kết nối lại.";
    } else if (oauthError) {
        error = "Bạn chưa cấp quyền GitHub. Bạn có thể thử kết nối lại.";
    } else if (code && state) {
        try {
            const result = await gitAnalysisService.handleOAuthCallback(
                candidateId,
                code,
                state
            );
            return { ...result, candidateId, report: null, justConnected: true };
        } catch (err: unknown) {
            error = errorMessage(err, "Ủy quyền GitHub thất bại. Vui lòng kết nối lại.");
        }
    }

    const status = await gitAnalysisService.getStatus(candidateId);
    return { ...status, candidateId, error };
}

export default function GitVerificationPage() {
    const [candidateId, setCandidateId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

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

    const initialLoad = useRef<Promise<GitPageData> | null>(null);

    useEffect(() => {
        let active = true;
        // React Strict Mode can re-run the effect while the one-use OAuth code is being exchanged.
        initialLoad.current ??= loadGitPage();
        void initialLoad.current
            .then((data) => {
                if (!active) return;
                setCandidateId(data.candidateId);
                setAccount(data.account);
                setRepos(data.repositories);
                setSelectedRepoIds(
                    data.repositories
                        .filter((repo) => repo.isSelected)
                        .map((repo) => repo.id)
                );
                setReport(data.report);
                setCurrentStep(data.report ? "report" : "connect");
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
    }, []);

    const isConnected = account !== null;

    const handleConnectOAuth = async () => {
        setError(null);
        setSuccessMessage(null);
        setIsSyncing(true);
        try {
            const { authorizeUrl } = await gitAnalysisService.getOAuthAuthorizeUrl();
            const target = new URL(authorizeUrl);
            const state = target.searchParams.get("state");
            if (
                target.origin !== "https://github.com" ||
                target.pathname !== "/login/oauth/authorize" ||
                !state
            ) {
                throw new Error("Không nhận được URL ủy quyền hợp lệ.");
            }
            sessionStorage.setItem(OAUTH_STATE_KEY, state);
            window.location.assign(target.href);
        } catch (err: unknown) {
            setError(errorMessage(err, "Không thể khởi tạo kết nối GitHub."));
            setIsSyncing(false);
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
                "Bạn có chắc muốn huỷ kết nối GitHub? Toàn bộ dữ liệu phân tích Git sẽ bị xoá và không thể khôi phục."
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
        if (selectedRepoIds.includes(repoId)) {
            setSelectedRepoIds(selectedRepoIds.filter((id) => id !== repoId));
        } else if (selectedRepoIds.length < 5) {
            setSelectedRepoIds([...selectedRepoIds, repoId]);
        } else {
            alert("Bạn chỉ được chọn tối đa 5 repository.");
        }
    };

    const handleAnalyze = async () => {
        if (!candidateId || isAnalyzing || isSyncing || selectedRepoIds.length === 0)
            return;

        setIsAnalyzing(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const reportData = await gitAnalysisService.analyzeGit(
                candidateId,
                selectedRepoIds
            );
            const evaluated = new Map(
                reportData.evaluatedRepositories.map((repo) => [repo.id, repo])
            );
            setRepos((current) =>
                current.map(
                    (repo) => evaluated.get(repo.id) ?? { ...repo, isSelected: false }
                )
            );
            setReport(reportData);
            setSuccessMessage("Phân tích và chấm điểm hoàn tất.");
            setCurrentStep("report");
        } catch (err: unknown) {
            setError(
                errorMessage(err, "Có lỗi trong quá trình phân tích. Vui lòng thử lại.")
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (isLoading || isAnalyzing) {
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

    return (
        <div className={styles.page}>
            <GitVerificationHero />
            <VerificationStepper
                currentStep={currentStep}
                isConnected={isConnected}
                selectedCount={selectedRepoIds.length}
                hasReport={Boolean(report)}
                onStepChange={setCurrentStep}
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
                    onSelectRepositories={() => setCurrentStep("select")}
                />
            )}
            {currentStep === "select" && (
                <RepositorySelection
                    repos={repos}
                    selectedRepoIds={selectedRepoIds}
                    searchKeyword={searchKeyword}
                    selectedLanguageFilter={selectedLanguageFilter}
                    isSyncing={isSyncing}
                    onSearchChange={setSearchKeyword}
                    onLanguageChange={setSelectedLanguageFilter}
                    onToggleRepo={toggleSelectRepo}
                    onAnalyze={handleAnalyze}
                />
            )}
            {currentStep === "report" && report && (
                <VerificationReport
                    report={report}
                    isSyncing={isSyncing}
                    onBack={() => setCurrentStep("select")}
                    onDisconnect={handleDisconnect}
                />
            )}
        </div>
    );
}
