export function BrandMark({ size = 28 }: { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <rect
                x="1"
                y="1"
                width="26"
                height="26"
                rx="6"
                fill="#19191b"
                stroke="rgba(237, 237, 237, 0.14)"
                strokeWidth="1"
            />
            <path
                d="M8 9.5H20M14 9.5V19.5"
                stroke="#ededed"
                strokeWidth="1.75"
                strokeLinecap="round"
            />
            <circle cx="19" cy="18.5" r="2.5" fill="#f59e0b" />
        </svg>
    );
}

export function VerificationSeal({ size = 16, className = '' }: { size?: number; className?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-hidden="true"
        >
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
            <path
                d="M5.25 8.15L7.1 10L10.75 6"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
