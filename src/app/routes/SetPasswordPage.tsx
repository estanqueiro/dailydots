import { useNavigate } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthForm } from '../../features/auth/components/AuthForm'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useAuthAction } from '../../features/auth/hooks/useAuthAction'

export function SetPasswordPage() {
  const { actions } = useAuth()
  const navigate = useNavigate()
  const save = useAuthAction(async (password: string) => {
    await actions.setPassword(password)
    await navigate('/', { replace: true })
  })

  return (
    <>
      <PageHeader title="Set password" />
      <AuthForm
        kinds={['newPassword']}
        submitLabel="Save password"
        isPending={save.isPending}
        error={save.error}
        attempt={save.submittedAt}
        onSubmit={({ newPassword }) => save.mutate(newPassword)}
      />
    </>
  )
}
