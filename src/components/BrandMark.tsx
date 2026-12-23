interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Lambang geometris sederhana untuk identitas prototipe BIMA â€” BAZNAS Kota Makassar.
 */
export function BrandMark({ size = 32, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#0D5C3B" />
      <path
        d="M18 6.5L27.5 16L18 29.5L8.5 16L18 6.5Z"
        stroke="#ECF4EF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M18 11.2L22.8 16L18 24.4L13.2 16L18 11.2Z"
        fill="#D6B25E"
        fillOpacity="0.92"
      />
    </svg>
  );
}

