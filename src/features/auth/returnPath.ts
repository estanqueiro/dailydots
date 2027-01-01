/** Where to go after signing in. Only paths within this app are accepted. */
export function readReturnPath(state: unknown): string {
  const from =
    typeof state === 'object' && state !== null && 'from' in state
      ? state.from
      : undefined
  return typeof from === 'string' && /^\/(?![/\\])/.test(from) ? from : '/'
}
