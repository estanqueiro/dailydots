export const MOODS = [
  { value: 'great', label: 'Great', dotClass: 'bg-mood-great' },
  { value: 'good', label: 'Good', dotClass: 'bg-mood-good' },
  { value: 'okay', label: 'Okay', dotClass: 'bg-mood-okay' },
  { value: 'low', label: 'Low', dotClass: 'bg-mood-low' },
  { value: 'rough', label: 'Rough', dotClass: 'bg-mood-rough' },
] as const

export type Mood = (typeof MOODS)[number]['value']

export function isMood(value: unknown): value is Mood {
  return MOODS.some((mood) => mood.value === value)
}
