interface IconProps {
  size?: number;
  className?: string;
}

export function AppIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Text block with blue background */}
      <rect x="4" y="4" width="88" height="80" rx="12" fill="#4a90d9" />
      {/* White text lines inside */}
      <rect x="16" y="20" width="52" height="8" rx="4" fill="white" opacity="0.9" />
      <rect x="16" y="36" width="64" height="8" rx="4" fill="white" opacity="0.9" />
      <rect x="16" y="52" width="40" height="8" rx="4" fill="white" opacity="0.9" />
      {/* Orange plus sign */}
      <circle cx="96" cy="96" r="32" fill="#f59e0b" />
      <path
        d="M96 76 L96 116 M76 96 L116 96"
        fill="none"
        stroke="white"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  );
}
