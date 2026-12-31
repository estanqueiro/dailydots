import { clsx } from 'clsx'
import { useEffect, useRef, type MouseEvent } from 'react'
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

  // Tell keyboard and screen reader users that the route has changed.
  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    const main = mainRef.current
    if (main && !main.contains(document.activeElement)) main.focus()
  }, [pathname])

  function skipToMain(event: MouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <div className="min-h-dvh md:flex">
      <a
        href="#main"
        onClick={skipToMain}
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
            {links.map((link) => {
              const isExactPage =
                link.to === '/' ? pathname === '/' : pathname === link.to
              const isParentSection =
                link.to === '/journals' && pathname.startsWith('/journals/')

              return (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    aria-current={
                      isExactPage
                        ? 'page'
                        : isParentSection
                          ? 'location'
                          : undefined
                    }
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
              )
            })}
          </ul>
        </nav>
        <p className="mt-4 px-3 text-xs text-muted md:block">
          Entries are saved online and linked to this browser. Clearing site
          data removes your access to them.
        </p>
      </header>
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-8 outline-none focus:outline-solid focus:outline-2 focus:outline-offset-2 focus:outline-accent sm:px-8 md:py-12"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          <Outlet />
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
