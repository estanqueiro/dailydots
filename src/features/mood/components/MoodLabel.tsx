import { clsx } from 'clsx'
import { MOODS, type Mood } from '../types'

interface MoodLabelProps {
  mood: Mood
}

export function MoodLabel({ mood }: MoodLabelProps) {
  const option = MOODS.find((candidate) => candidate.value === mood)
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={clsx('size-2.5 rounded-full', option?.dotClass)}
      />
      {option?.label}
    </span>
  )
}
