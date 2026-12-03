import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Building2, ContactRound, Users } from "lucide-react";

import Button from "../../../../components/common/button/Button";
import Spinner from "../../../../components/common/spinner/Spinner";
import {
    createRecruiterProfile,
    getCompanyRecruiters,
    getRecruiterProfile,
    updateRecruiterProfile,
} from "../../../../services/recruiterProfileService";
import type {
    CompanyProfileResponse,
    RecruiterProfileResponse,
} from "../../../../types/authTypes";
import CompanyPanel, { CompanyPanelRow } from "../company-panel/CompanyPanel";

interface CompanyTeamProps {
    company: CompanyProfileResponse | null;
    email: string | null;
}

function CompanyTeam({ company, email }: CompanyTeamProps) {
    const companyId = company?.companyId;
    const [members, setMembers] = useState<RecruiterProfileResponse[]>([]);
    const [self, setSelf] = useState<RecruiterProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [identityUnavailable, setIdentityUnavailable] = useState(false);
    const [missingSelf, setMissingSelf] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        async function loadTeam() {
            setLoading(true);
            setError("");
            try {
                let recruiter: RecruiterProfileResponse | null = null;
                let missing = false;
                try {
                    recruiter = await getRecruiterProfile();
                } catch (err) {
                    missing = isAxiosError(err) && err.response?.status === 404;
                    if (!missing && !companyId) throw err;
                    if (active) {
                        setIdentityUnavailable(!missing);
                    }
                }
                if (!active) return;
                const teamId = companyId || recruiter?.companyId;
                const roster = teamId ? await getCompanyRecruiters(teamId) : [];
                if (active) {
                    setSelf(recruiter);
                    setMissingSelf(missing);
                    setMembers(roster);
                    if (recruiter) setIdentityUnavailable(false);
                }
            } catch {
                if (active) setError("Không thể tải đội ngũ tuyển dụng.");
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadTeam();
        return () => {
            active = false;
        };
    }, [companyId, attempt]);

    async function linkRecruiter() {
        if (!companyId || saving || (!missingSelf && !self)) return;
        setSaving(true);
        setSaveMessage("");
        try {
            const profile = await (missingSelf
                ? createRecruiterProfile(companyId)
                : updateRecruiterProfile(companyId));
            setSelf(profile);
            setMissingSelf(false);
            setSaveMessage("Đã liên kết hồ sơ nhà tuyển dụng với doanh nghiệp.");
            setAttempt((current) => current + 1);
        } catch {
            setSaveMessage("Không lưu được liên kết doanh nghiệp. Vui lòng thử lại.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <CompanyPanel
            id="company-team"
            tabIndex={-1}
            title="Doanh nghiệp & đội ngũ"
            icon={<Users size={20} />}
        >
            {company && (
                <CompanyPanelRow as="div">
                    <Building2
                        size={22}
                        aria-hidden="true"
                    />
                    <div>
                        <strong>{company.companyName}</strong>
                        <small>{company.headquartersAddress}</small>
                        <small>Đại diện pháp luật · {company.legalRepresentative}</small>
                    </div>
                </CompanyPanelRow>
            )}
            <h3>
                Đội ngũ tuyển dụng
                {!loading && !error && ` · ${members.length} thành viên`}
            </h3>
            {loading ? (
                <Spinner
                    size="sm"
                    label="Đang tải đội ngũ…"
                />
            ) : error ? (
                <div role="alert">
                    <p>{error}</p>
                    <Button
                        variant="outline"
                        onClick={() => setAttempt(attempt + 1)}
                    >
                        Thử lại
                    </Button>
                </div>
            ) : members.length > 0 ? (
                <ul>
                    {members.map((member) => {
                        const current = member.recruiterId === self?.recruiterId;
                        const shortId = member.recruiterId.slice(0, 8);

                        return (
                            <CompanyPanelRow key={member.recruiterId}>
                                <ContactRound
                                    size={21}
                                    aria-hidden="true"
                                />
                                <div>
                                    <strong>
                                        {current
                                            ? email || "Tài khoản của bạn"
                                            : `Nhà tuyển dụng · ${shortId}`}
                                    </strong>
                                    <small>
                                        {current ? "Bạn" : "Thành viên"}
                                        {member.createdAt && (
                                            <>
                                                {" "}
                                                · Tham gia{" "}
                                                {new Date(
                                                    member.createdAt
                                                ).toLocaleDateString("vi-VN")}
                                            </>
                                        )}
                                    </small>
                                </div>
                            </CompanyPanelRow>
                        );
                    })}
                </ul>
            ) : (
                <p>Chưa có thành viên trong đội ngũ.</p>
            )}
            {!loading && !error && identityUnavailable && (
                <p>
                    Chưa xác định được tài khoản của bạn trong danh sách.{" "}
                    <button
                        type="button"
                        onClick={() => setAttempt(attempt + 1)}
                    >
                        Thử lại
                    </button>
                </p>
            )}
            {!loading && !error && companyId && (missingSelf || (self && self.companyId !== companyId)) && (
                <Button type="button" variant="outline" loading={saving} onClick={linkRecruiter}>
                    {missingSelf ? "Tạo hồ sơ nhà tuyển dụng" : "Cập nhật liên kết doanh nghiệp"}
                </Button>
            )}
            {saveMessage && <p role="status">{saveMessage}</p>}
        </CompanyPanel>
    );
}

export default CompanyTeam;
