import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { getCandidateProfile, getLocalCandidateAvatar } from "../../../services/candidateProfileService";
import type { CandidateProfileResponse } from "../../../types/authTypes";

interface ProfileLoadFailure {
    pathname: string;
    attempt: number;
    missing: boolean;
    message: string;
}

export function useCandidateAccount(enabled: boolean, pathname: string) {
    const [profile, setProfile] = useState<CandidateProfileResponse | null>(null);
    const [failure, setFailure] = useState<ProfileLoadFailure | null>(null);
    const [attempt, setAttempt] = useState(0);
    const currentFailure =
        !profile && failure?.pathname === pathname && failure.attempt === attempt
            ? failure
            : null;

    useEffect(() => {
        if (!enabled || profile) return;
        let active = true;

        void getCandidateProfile()
            .then((data) => {
                if (active) setProfile(data);
            })
            .catch((cause) => {
                if (!active) return;

                const status = isAxiosError(cause) ? cause.response?.status : undefined;
                let message = "Không thể tải hồ sơ cá nhân. Vui lòng thử lại.";
                if (status === 404) message = "";
                if (status === 401) {
                    message = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
                }
                if (isAxiosError(cause) && cause.code === "ECONNABORTED") {
                    message = "Máy chủ phản hồi chậm. Bạn có thể thử tải lại hồ sơ.";
                }

                setFailure({
                    pathname,
                    attempt,
                    missing: status === 404,
                    message,
                });
            });
        return () => {
            active = false;
        };
    }, [enabled, pathname, attempt, profile]);

    function retry() {
        setAttempt((current) => current + 1);
    }

    function updateProfile(saved: CandidateProfileResponse) {
        setProfile(saved);
    }

    const localAvatar = getLocalCandidateAvatar(profile?.candidateId);
    return {
        profile,
        avatarUrl: localAvatar || profile?.avatarUrl?.trim(),
        isLocalAvatar: Boolean(localAvatar),
        loading: enabled && !profile && !currentFailure,
        missing: currentFailure?.missing ?? false,
        error: currentFailure?.message ?? "",
        retry,
        updateProfile,
    };
}

export type CandidateAccount = ReturnType<typeof useCandidateAccount>;
