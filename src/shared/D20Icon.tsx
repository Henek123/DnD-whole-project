export default function D20Icon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`d20-icon ${className}`.trim()}
      viewBox="0 0 64 64"
      role="img"
      aria-label="D&D Logo"
    >
      <path d="M32 3 57 17v30L32 61 7 47V17Z" />
      <path d="M32 3 19 24 7 17m50 0L45 24 32 3M7 47l12-23 13 37m25-14L45 24 32 61M19 24h26M7 47l25 14 25-14" />
    </svg>
  );
}
