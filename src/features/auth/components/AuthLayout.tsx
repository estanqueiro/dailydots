import { Link, Outlet } from 'react-router'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { useRouteFocus } from '../../../hooks/useRouteFocus'
import { useAuth } from '../hooks/useAuth'

/** The frame around the pages for signing in and out of an account. */
export function AuthLayout() {
  const mainRef = useRouteFocus()
  const { state, notice } = useAuth()

  return (
    <main
      ref={mainRef}
      tabIndex={-1}
      className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12 outline-none"
    >
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="" className="size-9 shrink-0 rounded-lg" />
        <p className="text-sm font-semibold">Daily Journal</p>
      </div>
      {notice && <Notice tone="success">{notice}</Notice>}
      <Outlet />
      {state.status !== 'signedOut' && (
        <Link to="/" className={`${buttonStyles()} self-start`}>
          Back to the journal
        </Link>
      )}
    </main>
  )
}
