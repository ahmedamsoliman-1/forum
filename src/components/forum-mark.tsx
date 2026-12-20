/**
 * Forum One mark: a speech bubble fused with a circuit node — questions and
 * products in one glyph.
 */
export function ForumMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H12l-4.6 3.6c-.66.52-1.4.05-1.4-.72V16A2 2 0 0 1 4 14Z" />
      <circle cx="9" cy="10" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="12.5" cy="10" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="16" cy="10" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
