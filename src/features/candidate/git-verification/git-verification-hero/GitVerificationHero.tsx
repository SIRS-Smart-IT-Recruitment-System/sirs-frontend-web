import styles from "./GitVerificationHero.module.css";

function GitVerificationHero() {
    return (
        <div className={styles.heroBanner}>
            <div className={styles.heroLeft}>
                <div className={styles.heroGithubCircle}>
                    <svg
                        height="40"
                        width="40"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                    >
                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                    </svg>
                </div>
                <div className={styles.heroText}>
                    <h2>Xác thực & Chấm điểm Năng lực Git</h2>
                    <p>
                        Đánh giá quy chuẩn lập trình, tính kỷ luật commit và mức độ
                        đóng góp thực tế trên GitHub của bạn.
                    </p>
                </div>
            </div>

            {/* Right decorative isometric laptop & floating code badges */}
            <div className={styles.heroIllustration}>
                <div className={styles.laptopContainer}>
                    {/* Floating code chips */}
                    <div className={styles.floatingCodeBadge}>&lt;/&gt;</div>
                    <div className={styles.floatingHexBadge}>&lt;/&gt;</div>
                    <div className={styles.floatingDocCard}>
                        <div className={styles.docLine} style={{ width: 36 }} />
                        <div className={styles.docLine} style={{ width: 24 }} />
                        <div className={styles.docLine} style={{ width: 30 }} />
                    </div>

                    {/* Isometric Laptop Vector */}
                    <svg width="180" height="110" viewBox="0 0 180 110" fill="none">
                        {/* Base / Keyboard */}
                        <path
                            d="M20 75L120 88L165 72L65 60L20 75Z"
                            fill="#CBD5E1"
                        />
                        <path
                            d="M20 75L120 88L120 93L20 80L20 75Z"
                            fill="#94A3B8"
                        />
                        <path
                            d="M120 88L165 72L165 77L120 93L120 88Z"
                            fill="#64748B"
                        />
                        {/* Screen Lid */}
                        <path
                            d="M65 60L65 15L145 10L145 55L65 60Z"
                            fill="#F8FAFC"
                        />
                        <path
                            d="M68 57L68 18L142 13L142 53L68 57Z"
                            fill="#0F172A"
                        />
                        {/* GitHub Logo on Laptop Screen */}
                        <circle cx="105" cy="35" r="14" fill="#1E293B" />
                        <path
                            d="M105 25C99.48 25 95 29.48 95 35C95 39.42 97.87 43.17 101.84 44.49C102.34 44.58 102.52 44.27 102.52 44.01C102.52 43.77 102.51 42.98 102.51 42.15C99.73 42.75 99.14 40.94 99.14 40.94C98.69 39.79 98.03 39.48 98.03 39.48C97.12 38.86 98.1 38.87 98.1 38.87C99.1 38.94 99.63 39.9 99.63 39.9C100.52 41.43 101.96 40.99 102.53 40.73C102.62 40.08 102.88 39.64 103.17 39.39C100.95 39.14 98.62 38.28 98.62 34.45C98.62 33.36 99.01 32.47 99.65 31.77C99.55 31.52 99.2 30.5 99.75 29.13C99.75 29.13 100.59 28.87 102.5 30.16C103.3 29.94 104.15 29.83 105 29.83C105.85 29.83 106.7 29.94 107.5 30.16C109.41 28.87 110.25 29.13 110.25 29.13C110.8 30.5 110.45 31.52 110.35 31.77C110.99 32.47 111.38 33.36 111.38 34.45C111.38 38.29 109.04 39.14 106.82 39.39C107.18 39.7 107.49 40.3 107.49 41.24C107.49 42.58 107.48 43.66 107.48 44C107.48 44.26 107.66 44.58 108.16 44.48C112.13 43.16 115 39.42 115 35C115 29.48 110.52 25 105 25Z"
                            fill="#FFFFFF"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}

export default GitVerificationHero;
