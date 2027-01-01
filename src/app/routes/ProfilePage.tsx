import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthForm } from '../../features/auth/components/AuthForm'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useAuthAction } from '../../features/auth/hooks/useAuthAction'
import { describeAuthError } from '../../features/auth/services/authErrors'

export function ProfilePage() {
  const { state } = useAuth()

  return (
    <>
      <PageHeader title="Profile" />
      {state.status === 'account' ? (
        <AccountDetails
          key={state.userId}
          email={state.email}
          initialName={state.name}
          registeredAt={state.registeredAt}
          lastSignedInAt={state.lastSignedInAt}
        />
      ) : (
        <section className="flex flex-col gap-4">
          <p>
            You are writing as a guest. Your entries can only be opened in this
            browser.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/sign-up" className={buttonStyles('primary')}>
              Create account
            </Link>
            <Link to="/sign-in" className={buttonStyles()}>
              Sign in
            </Link>
          </div>
        </section>
      )}
    </>
  )
}

function formatAccountDate(value: string | undefined): string {
  if (!value) return 'Not available'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Not available'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

function AccountDetails({
  email,
  initialName,
  registeredAt,
  lastSignedInAt,
}: {
  email: string
  initialName: string
  registeredAt: string | undefined
  lastSignedInAt: string | undefined
}) {
  const { actions } = useAuth()
  const [name, setName] = useState(initialName)
  const [password, setPassword] = useState<string | null>(null)
  const saveName = useAuthAction((value: string) => actions.setName(value))
  const signOut = useAuthAction(() => actions.signOut())
  const remove = useAuthAction((value: string) => actions.deleteAccount(value))

  function handleSaveName(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (!saveName.isPending) saveName.mutate(name)
  }

  return (
    <>
      <section aria-label="Profile details" className="flex flex-col gap-5">
        <form onSubmit={handleSaveName} className="flex flex-col gap-4">
          <div>
            <label htmlFor="profile-name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="profile-name"
              autoComplete="name"
              value={name}
              readOnly={saveName.isPending}
              onChange={(event) => {
                setName(event.target.value)
                saveName.reset()
              }}
              className="mt-2 block min-h-11 w-full rounded-md border border-control bg-surface px-3"
            />
          </div>
          <button
            type="submit"
            className={`${buttonStyles('primary')} self-start`}
            aria-disabled={saveName.isPending}
          >
            {saveName.isPending ? 'Saving…' : 'Save name'}
          </button>
          {saveName.isSuccess && <Notice tone="success">Name saved.</Notice>}
          {saveName.isError && (
            <Notice tone="error">{describeAuthError(saveName.error)}</Notice>
          )}
        </form>
        <dl className="flex flex-col gap-4">
          <div>
            <dt className="text-sm font-medium">Email</dt>
            <dd className="mt-1 break-all">{email || 'Not available'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">Registered on</dt>
            <dd className="mt-1">{formatAccountDate(registeredAt)}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">Last logged in</dt>
            <dd className="mt-1">{formatAccountDate(lastSignedInAt)}</dd>
          </div>
        </dl>
      </section>
      <section className="flex flex-col items-start gap-4">
        <Link to="/set-password" className={buttonStyles()}>
          Change password
        </Link>
        <button
          type="button"
          className={buttonStyles()}
          aria-disabled={signOut.isPending}
          onClick={() => {
            if (!signOut.isPending) signOut.mutate(undefined)
          }}
        >
          Sign out
        </button>
        {signOut.isError && (
          <Notice tone="error">{describeAuthError(signOut.error)}</Notice>
        )}
      </section>
      <section
        aria-labelledby="delete-account-heading"
        className="flex flex-col gap-4 rounded-lg border border-danger p-5"
      >
        <h2 id="delete-account-heading" className="text-lg font-semibold">
          Delete account
        </h2>
        <p className="text-sm">
          This permanently deletes your account and every journal entry in it.
          Enter your password to continue.
        </p>
        <AuthForm
          kinds={['password']}
          submitLabel="Delete account"
          isPending={remove.isPending}
          error={remove.error}
          attempt={remove.submittedAt}
          onSubmit={(values) => {
            remove.reset()
            setPassword(values.password)
          }}
        />
      </section>
      {password !== null && (
        <ConfirmDialog
          title="Delete your account?"
          description="Your account and all its entries will be gone for good."
          confirmLabel="Delete permanently"
          isPending={remove.isPending}
          onCancel={() => setPassword(null)}
          onConfirm={() => {
            remove.mutate(password, { onSettled: () => setPassword(null) })
          }}
        />
      )}
    </>
  )
}
