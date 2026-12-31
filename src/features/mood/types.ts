export const MOODS = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'sad', label: 'Sad', emoji: '😔' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'frustrated', label: 'Frustrated', emoji: '😤' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'excited', label: 'Excited', emoji: '🤩' },
  { value: 'anxious', label: 'Anxious', emoji: '😰' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
] as const

export type Mood = (typeof MOODS)[number]['value']

export function isMood(value: unknown): value is Mood {
  return MOODS.some((mood) => mood.value === value)
}

/** The text in the database's mood column, such as "😊 Happy". */
export function toStoredMood(mood: Mood): string {
  const option = MOODS.find((candidate) => candidate.value === mood)
  if (!option) throw new Error('Invalid mood')
  return `${option.emoji} ${option.label}`
}

export function fromStoredMood(stored: string): Mood | null {
  return (
    MOODS.find((mood) => toStoredMood(mood.value) === stored)?.value ?? null
  )
}

// Browser entries saved by earlier versions still use the original five moods.
// The database migrations convert online entries the same way.
const LEGACY_MOODS = new Map<unknown, Mood>([
  ['great', 'excited'],
  ['good', 'happy'],
  ['okay', 'neutral'],
  ['low', 'sad'],
  ['rough', 'frustrated'],
])

/** Returns the current mood for a legacy one, and any other value unchanged. */
export function upgradeMood(value: unknown): unknown {
  return LEGACY_MOODS.get(value) ?? value
}
