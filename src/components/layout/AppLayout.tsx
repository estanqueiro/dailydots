import { clsx } from 'clsx'
import type { MouseEvent } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useRouteFocus } from '../../hooks/useRouteFocus'
import { buttonStyles } from '../ui/buttonStyles'
import { Notice } from '../ui/Notice'

const links = [
  { to: '/', label: 'Home' },
  { to: '/journals', label: 'My Journals' },
  { to: '/new', label: 'Add Journal' },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const mainRef = useRouteFocus()
  const { state, notice, dismissNotice } = useAuth()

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
        <div className="flex items-center justify-between gap-2">
          <NavLink
            to="/"
            className="flex min-w-0 items-center gap-2 rounded-md px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <img
              src="/logo.png"
              alt=""
              className="size-9 shrink-0 rounded-lg"
            />
            <p className="text-sm font-semibold whitespace-nowrap">
              Daily Journal
            </p>
          </NavLink>
          <NavLink
            to="/profile"
            aria-label="My profile"
            title="My profile"
            className={({ isActive }) =>
              clsx(
                'flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                isActive
                  ? 'bg-accent-soft text-ink'
                  : 'text-muted hover:bg-accent-soft hover:text-ink',
              )
            }
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-5"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
            </svg>
          </NavLink>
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
                        'flex min-h-11 items-center rounded-md px-2 text-sm sm:px-3',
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
          {state.status === 'account'
            ? 'Signed in. Entries are saved to your account.'
            : 'Entries are saved online and linked to this browser. Create an account to keep them if site data is cleared.'}
        </p>
      </header>
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-8 outline-none focus:outline-solid focus:outline-2 focus:outline-offset-2 focus:outline-accent sm:px-8 md:py-12"
      >
        <div
          className={clsx(
            'mx-auto flex w-full flex-col gap-8',
            pathname === '/journals' ? 'max-w-screen-2xl' : 'max-w-2xl',
          )}
        >
          {notice && (
            <Notice tone="success" takeFocus>
              <p>{notice}</p>
              <button
                type="button"
                className={`${buttonStyles()} mt-2`}
                onClick={() => {
                  dismissNotice()
                  mainRef.current?.focus()
                }}
              >
                Dismiss
              </button>
            </Notice>
          )}
          <Outlet />
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
