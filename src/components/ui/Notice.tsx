import { clsx } from 'clsx'
import { useEffect, useRef, type ReactNode } from 'react'

type NoticeTone = 'info' | 'success' | 'error'

interface NoticeProps {
  tone?: NoticeTone
  /** Moves focus here, for when the control that had it has been removed. */
  takeFocus?: boolean
  children: ReactNode
}

const tones: Record<NoticeTone, string> = {
  info: 'border-accent bg-accent-soft text-ink',
  success: 'border-success bg-surface text-success',
  error: 'border-danger bg-surface text-danger',
}

export function Notice({ tone = 'info', takeFocus, children }: NoticeProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (takeFocus) ref.current?.focus()
  }, [takeFocus])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={tone === 'error' ? 'alert' : 'status'}
      className={clsx('rounded-md border px-4 py-3 text-sm', tones[tone])}
    >
      {children}
    </div>
  )
}
