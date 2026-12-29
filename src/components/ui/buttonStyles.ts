import { clsx } from 'clsx'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

const variants: Record<ButtonVariant, string> = {
  primary: 'border-accent bg-accent text-white hover:brightness-110',
  secondary: 'border-control bg-surface text-ink hover:bg-accent-soft',
  danger: 'border-danger bg-surface text-danger hover:bg-danger/10',
}

export function buttonStyles(variant: ButtonVariant = 'secondary'): string {
  return clsx(
    'inline-flex min-h-11 items-center justify-center rounded-md border px-4 py-2',
    'text-sm font-medium transition motion-reduce:transition-none',
    'active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-60',
    variants[variant],
  )
}
