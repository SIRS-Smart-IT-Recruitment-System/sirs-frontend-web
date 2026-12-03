import { Award, Check } from "lucide-react";
import type { GitVerificationStep } from "../../../../types/gitVerificationTypes";
import styles from "./VerificationStepper.module.css";

interface VerificationStepperProps {
    currentStep: GitVerificationStep;
    isConnected: boolean;
    selectedCount: number;
    hasReport: boolean;
    onStepChange: (step: GitVerificationStep) => void;
}

function VerificationStepper({
    currentStep,
    isConnected,
    selectedCount,
    hasReport,
    onStepChange,
}: VerificationStepperProps) {
    const selectionComplete = selectedCount > 0 && hasReport;
    const selectionCircle = currentStep === "select"
        ? styles.stepCircleActive
        : selectionComplete
          ? styles.stepCircleDone
          : styles.stepCirclePending;
    const reportCircle = currentStep === "report"
        ? styles.stepCircleActive
        : hasReport
          ? styles.stepCircleDone
          : styles.stepCirclePending;

    return (
        <div className={styles.stepperCard}>
            {/* Step 1 */}
            <button
                type="button"
                className={styles.stepItem}
                aria-current={currentStep === "connect" ? "step" : undefined}
                onClick={() => onStepChange("connect")}
            >
                <div
                    className={`${styles.stepCircle} ${isConnected ? styles.stepCircleDone : styles.stepCircleActive}`}
                >
                    {isConnected ? <Check size={16} /> : "1"}
                </div>
                <div className={styles.stepLabels}>
                    <span className={styles.stepTitle}>1. Liên kết GitHub</span>
                    <span
                        className={
                            isConnected
                                ? styles.stepSubtextDone
                                : styles.stepSubtextActive
                        }
                    >
                        {isConnected ? "Đã hoàn thành" : "Chưa hoàn thành"}
                    </span>
                </div>
            </button>

            {/* Connector 1 */}
            <div
                className={`${styles.stepperConnector} ${isConnected ? styles.connectorFilled : ""}`}
            />

            {/* Step 2 */}
            <button
                type="button"
                className={styles.stepItem}
                aria-current={currentStep === "select" ? "step" : undefined}
                onClick={() => onStepChange("select")}
            >
                <div
                    className={`${styles.stepCircle} ${selectionCircle}`}
                >
                    {selectionComplete ? (
                        <Check size={16} />
                    ) : (
                        "2"
                    )}
                </div>
                <div className={styles.stepLabels}>
                    <span className={styles.stepTitle}>
                        Chọn Repository tiêu biểu ({selectedCount}/5)
                    </span>
                    <span
                        className={
                            currentStep === "select"
                                ? styles.stepSubtextActive
                                : selectedCount > 0
                                  ? styles.stepSubtextDone
                                  : styles.stepSubtextPending
                        }
                    >
                        {selectedCount > 0
                            ? `Đã chọn ${selectedCount} repo`
                            : "Chưa chọn"}
                    </span>
                </div>
            </button>

            {/* Connector 2 */}
            <div
                className={`${styles.stepperConnector} ${hasReport ? styles.connectorFilled : ""}`}
            />

            {/* Step 3 */}
            <button
                type="button"
                className={styles.stepItem}
                aria-current={currentStep === "report" ? "step" : undefined}
                onClick={() => onStepChange("report")}
            >
                <div
                    className={`${styles.stepCircle} ${reportCircle}`}
                >
                    {hasReport ? <Award size={16} /> : "3"}
                </div>
                <div className={styles.stepLabels}>
                    <span className={styles.stepTitle}>Báo cáo & Điểm số</span>
                    <span
                        className={
                            hasReport
                                ? styles.stepSubtextDone
                                : styles.stepSubtextPending
                        }
                    >
                        {hasReport ? "Đã có báo cáo" : "Chưa thực hiện"}
                    </span>
                </div>
            </button>
        </div>
    );
}

export default VerificationStepper;
