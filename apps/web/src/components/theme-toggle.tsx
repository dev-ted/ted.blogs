import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

import { Icon } from './icon'

/** Runs in <head> before paint so the saved theme applies with no flash. */
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // Private mode: the choice just won't persist.
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-[color,transform] duration-150 ease-out hover:text-foreground active:scale-[0.97]"
    >
      <span className="dark:hidden">
        <Icon icon={Moon02Icon} className="size-[18px]" />
      </span>
      <span className="hidden dark:inline">
        <Icon icon={Sun03Icon} className="size-[18px]" />
      </span>
    </button>
  )
}
