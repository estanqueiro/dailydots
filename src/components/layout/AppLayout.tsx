import { clsx } from 'clsx'
import { useEffect, useRef } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'

const links = [
  { to: '/', label: 'Home' },
  { to: '/journals', label: 'My Journals' },
  { to: '/new', label: 'Add Journal' },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const previousPathname = useRef(pathname)

  useEffect(() => {
    const pageTitle =
      pathname === '/'
        ? 'Home'
        : pathname === '/journals'
          ? 'My Journals'
          : pathname === '/new'
            ? 'Add Journal'
            : pathname.startsWith('/journals/')
              ? 'Journal'
              : 'Page not found'

    document.title = `${pageTitle} - Dailydots`
  }, [pathname])

  // Tell keyboard and screen reader users that the page has changed.
  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    const main = mainRef.current
    if (main && !main.contains(document.activeElement)) main.focus()
  }, [pathname])

  return (
    <div className="min-h-dvh md:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <header className="border-b border-line px-4 py-3 md:w-60 md:shrink-0 md:border-r md:border-b-0 md:py-6">
        <div className="flex items-center gap-2 px-3">
          <img src="/logo.png" alt="" className="size-9 shrink-0 rounded-lg" />
          <p className="text-sm font-semibold">Daily Journal</p>
        </div>
        <nav aria-label="Main" className="mt-2 md:mt-4">
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    clsx(
                      'flex min-h-11 items-center rounded-md px-3 text-sm',
                      isActive
                        ? 'bg-accent-soft font-semibold text-ink'
                        : 'text-muted hover:bg-accent-soft hover:text-ink',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-4 hidden px-3 text-xs text-muted md:block">
          Entries are stored only in this browser.
        </p>
      </header>
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-8 outline-none sm:px-8 md:py-12"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          <Outlet />
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
