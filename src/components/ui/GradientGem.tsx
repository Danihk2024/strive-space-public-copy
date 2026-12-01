// Inline gradient icon (stroke uses the same gradient)
export const GradientGem = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="url(#gemGradient)"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gemGradient" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#2563eb" />   {/* blue-600 */}
        <stop offset="100%" stopColor="#9333ea" /> {/* purple-600 */}
      </linearGradient>
    </defs>
    {/* Paths for a gem icon (compatible with lucide-style outline) */}
    <path d="M6 3h12l3 4-9 14-9-14 3-4z" />
    <path d="M3 7h18" />
  </svg>
);
