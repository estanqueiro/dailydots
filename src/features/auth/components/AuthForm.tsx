import { useId, useRef, useState, type SubmitEvent } from 'react'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Notice } from '../../../components/ui/Notice'
import { describeAuthError } from '../services/authErrors'

export type FieldKind = 'email' | 'password' | 'newPassword'

const fields = {
  email: {
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    check: (value: string) =>
      /^\S+@\S+\.\S+$/.test(value) ? undefined : 'Enter an email address.',
  },
  password: {
    label: 'Password',
    type: 'password',
    autoComplete: 'current-password',
    check: (value: string) => (value ? undefined : 'Enter your password.'),
  },
  newPassword: {
    label: 'New password',
    type: 'password',
    autoComplete: 'new-password',
    check: (value: string) =>
      value.length >= 8 ? undefined : 'Use at least 8 characters.',
  },
} as const

interface AuthFormProps {
  kinds: readonly FieldKind[]
  submitLabel: string
  isPending: boolean
  error: Error | null
  /** Changes on every attempt, so that a repeated failure is announced. */
  attempt: number
  onSubmit: (values: Record<FieldKind, string>) => void
}

export function AuthForm({
  kinds,
  submitLabel,
  isPending,
  error,
  attempt,
  onSubmit,
}: AuthFormProps) {
  const id = useId()
  const inputs = useRef<Partial<Record<FieldKind, HTMLInputElement>>>({})
  const [values, setValues] = useState({
    email: '',
    password: '',
    newPassword: '',
  })
  const [wasSubmitted, setWasSubmitted] = useState(false)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (isPending) return
    setWasSubmitted(true)
    const invalid = kinds.find((kind) => fields[kind].check(values[kind]))
    if (invalid) inputs.current[invalid]?.focus()
    else onSubmit(values)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {kinds.map((kind) => {
        const { label, type, autoComplete, check } = fields[kind]
        const fieldError = wasSubmitted ? check(values[kind]) : undefined
        const inputId = `${id}-${kind}`
        return (
          <div key={kind}>
            <label htmlFor={inputId} className="text-sm font-medium">
              {label}
            </label>
            <input
              ref={(input) => {
                if (input) inputs.current[kind] = input
              }}
              id={inputId}
              type={type}
              autoComplete={autoComplete}
              required
              readOnly={isPending}
              value={values[kind]}
              aria-invalid={fieldError !== undefined}
              aria-describedby={fieldError && `${inputId}-error`}
              onChange={(event) =>
                setValues({ ...values, [kind]: event.target.value })
              }
              className="mt-2 block min-h-11 w-full rounded-md border border-control bg-surface px-3"
            />
            {fieldError && (
              <p
                id={`${inputId}-error`}
                role="alert"
                className="mt-2 text-sm text-danger"
              >
                {fieldError}
              </p>
            )}
          </div>
        )
      })}
      {error && (
        <Notice key={attempt} tone="error">
          {describeAuthError(error)}
        </Notice>
      )}
      <button
        type="submit"
        aria-disabled={isPending}
        className={`${buttonStyles('primary')} self-start`}
      >
        {isPending ? 'Please wait…' : submitLabel}
      </button>
    </form>
  )
}
