import { Link } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { Notice } from '../../components/ui/Notice'
import { AuthForm } from '../../features/auth/components/AuthForm'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useAuthAction } from '../../features/auth/hooks/useAuthAction'

export function SignUpPage() {
  const { state, actions } = useAuth()
  const isGuest = state.status === 'guest'
  const submit = useAuthAction(
    ({ email, password }: { email: string; password: string }) =>
      isGuest ? actions.upgrade(email) : actions.signUp(email, password),
  )

  return (
    <>
      <PageHeader
        title="Create account"
        subtitle={
          isGuest
            ? 'Your entries come with you. You choose a password after confirming your email.'
            : 'Keep your journal on any device.'
        }
      />
      {submit.isSuccess ? (
        <Notice takeFocus>
          Check your email and open the link to confirm your address.
        </Notice>
      ) : (
        <>
          {state.status === 'guest' && state.pendingEmail && (
            <Notice>
              A confirmation link was sent to {state.pendingEmail}. Submit again
              to send a new one.
            </Notice>
          )}
          <AuthForm
            kinds={isGuest ? ['email'] : ['email', 'newPassword']}
            submitLabel="Create account"
            isPending={submit.isPending}
            error={submit.error}
            attempt={submit.submittedAt}
            onSubmit={({ email, newPassword }) =>
              submit.mutate({ email, password: newPassword })
            }
          />
        </>
      )}
      <p className="text-sm">
        Already have an account?{' '}
        <Link to="/sign-in" className="font-medium text-accent underline">
          Sign in
        </Link>
      </p>
    </>
  )
}
