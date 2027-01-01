import { Link } from 'react-router'
import { Notice } from '../../components/ui/Notice'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthForm } from '../../features/auth/components/AuthForm'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useAuthAction } from '../../features/auth/hooks/useAuthAction'

export function ForgotPasswordPage() {
  const { state, actions } = useAuth()
  const request = useAuthAction((email: string) =>
    actions.requestPasswordReset(email),
  )

  return (
    <>
      <PageHeader
        title="Reset password"
        subtitle="We will email you a link to choose a new one."
      />
      {state.status === 'guest' && (
        // The link signs in wherever it is opened, replacing the guest session.
        <Notice>
          Opening the link in this browser leaves your guest entries behind. To
          bring them with you, open it in another browser, then sign in here.
        </Notice>
      )}
      {request.isSuccess ? (
        <Notice takeFocus>
          If that email has an account, a reset link is on its way.
        </Notice>
      ) : (
        <AuthForm
          kinds={['email']}
          submitLabel="Send reset link"
          isPending={request.isPending}
          error={request.error}
          attempt={request.submittedAt}
          onSubmit={({ email }) => request.mutate(email)}
        />
      )}
      <Link to="/sign-in" className="text-sm font-medium text-accent underline">
        Back to sign in
      </Link>
    </>
  )
}
