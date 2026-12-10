import { Link } from '@tanstack/react-router'

/**
 * ted.blogs mark: two lines of writing above a teal waterline, reflected below it. The same
 * object-and-reflection idea as the hero and the post covers.
 */
export function LogoMark({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#0b3836" />
      <rect x="6" y="5.5" width="12" height="3.2" rx="1.6" fill="#fff" />
      <rect x="6" y="10.4" width="7.5" height="3.2" rx="1.6" fill="#fff" />
      <rect x="6" y="15.3" width="7.5" height="1.8" rx="0.9" fill="#2dd4bf" opacity="0.75" />
      <rect x="6" y="18.2" width="12" height="1.2" rx="0.6" fill="#2dd4bf" opacity="0.35" />
    </svg>
  )
}

export function Logo() {
  return (
    <Link to="/" className="inline-flex items-center gap-1.5 rounded-md text-foreground" aria-label="ted.blogs home">
      <LogoMark />
      <span className="text-[1.1875rem] font-semibold tracking-[-0.03em]">
        ted<span className="text-accent">.</span>blogs
      </span>
    </Link>
  )
}
