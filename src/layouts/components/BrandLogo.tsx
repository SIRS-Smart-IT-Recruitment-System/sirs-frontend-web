import logoSrc from "../../assets/logo.png";

interface BrandLogoProps {
    className: string;
    compact?: boolean;
}

export default function BrandLogo({ className, compact = false }: BrandLogoProps) {
    // Both views use the original PNG. The smaller view frames just the brand symbol.
    return (
        <svg
            className={className}
            viewBox={compact ? "87 67 121 100" : "85 66 330 123"}
            role="img"
            aria-label="SIRS"
            focusable="false"
        >
            <image href={logoSrc} width="536" height="220" />
        </svg>
    );
}
