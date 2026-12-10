/** ted.blogs mark: lines of writing above a teal waterline, reflected below it. */
const Mark = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#0b3836" />
    <rect x="6" y="5.5" width="12" height="3.2" rx="1.6" fill="#fff" />
    <rect x="6" y="10.4" width="7.5" height="3.2" rx="1.6" fill="#fff" />
    <rect x="6" y="15.3" width="7.5" height="1.8" rx="0.9" fill="#2dd4bf" opacity="0.75" />
    <rect x="6" y="18.2" width="12" height="1.2" rx="0.6" fill="#2dd4bf" opacity="0.35" />
  </svg>
)

/** Login screen lockup: mark + wordmark. */
export const Logo = () => (
  <span className="ted-logo">
    <Mark size={40} />
    <span>
      ted<span className="ted-logo__dot">.</span>blogs
    </span>
  </span>
)

/** Nav icon. */
export const Icon = () => (
  <span className="ted-icon">
    <Mark />
  </span>
)
