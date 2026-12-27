/** Router state that marks a navigation as safe for unsaved work. */
export interface NavigationState {
  /** The draft moves with the user to the new location. */
  readonly keepsDraft?: boolean
  /** The draft has just been saved. */
  readonly saved?: boolean
}

export function readNavigationState(state: unknown): NavigationState {
  if (typeof state !== 'object' || state === null) return {}
  return {
    keepsDraft: 'keepsDraft' in state && state.keepsDraft === true,
    saved: 'saved' in state && state.saved === true,
  }
}
