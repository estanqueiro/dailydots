/** Only the code is kept, so that nothing private reaches the screen or logs. */
export class AuthFailure extends Error {
  override readonly name = 'AuthFailure'
  readonly code: string

  constructor(code: string) {
    super(`Authentication failed (${code})`)
    this.code = code
  }
}

export function toAuthFailure(error: {
  code?: string
  name?: string
  status?: number
}): AuthFailure {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return new AuthFailure('network')
  }
  return new AuthFailure(error.code ?? 'unknown')
}

const messages: Record<string, string> = {
  network: 'The server could not be reached. Check your connection.',
  invalid_credentials: 'The email or password is not correct.',
  invalid_password: 'The password is not correct.',
  email_not_confirmed: 'Confirm your email address first, using the link sent.',
  email_exists: 'That email already has an account. Sign in instead.',
  user_already_exists: 'That email already has an account. Sign in instead.',
  weak_password: 'Choose a stronger password.',
  same_password: 'Choose a password you have not been using.',
  reauthentication_needed:
    'For your security, use “Forgot password” to change your password.',
  over_email_send_rate_limit:
    'Too many emails were requested. Wait a while and try again.',
  over_request_rate_limit: 'Too many attempts. Wait a moment and try again.',
  copy_failed:
    'Your guest entries could not all be copied, so you are still a guest. Try again, or sign in without copying them.',
}

export function describeAuthError(error: Error): string {
  const message =
    error instanceof AuthFailure ? messages[error.code] : undefined
  return message ?? 'That did not work. Try again.'
}
