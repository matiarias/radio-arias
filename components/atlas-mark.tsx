export function AtlasMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <path
        fill="none"
        stroke="#a6beff"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 33C1 23 10 6 24 5C37 4 46 16 42 29C39 40 25 47 14 40C9 37 6 31 7 25M3 33Q22 25 45 30M14 24Q20 13 32 16"
      />
      <circle cx="32" cy="16" r="3.9" fill="#f6f5ff" />
    </svg>
  );
}
