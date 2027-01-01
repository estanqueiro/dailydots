import { useState } from 'react'
import { Link } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthForm } from '../../features/auth/components/AuthForm'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useAuthAction } from '../../features/auth/hooks/useAuthAction'
import { describeAuthError } from '../../features/auth/services/authErrors'

export function AccountPage() {
  const { state } = useAuth()

  return (
    <>
      <PageHeader title="Account" />
      {state.status === 'account' ? (
        <AccountDetails email={state.email} />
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

function AccountDetails({ email }: { email: string }) {
  const { actions } = useAuth()
  const [password, setPassword] = useState<string | null>(null)
  const signOut = useAuthAction(() => actions.signOut())
  const remove = useAuthAction((value: string) => actions.deleteAccount(value))

  return (
    <>
      <section className="flex flex-col items-start gap-4">
        <p className="break-all">Signed in as {email}</p>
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
