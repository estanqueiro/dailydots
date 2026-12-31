-- Replaces the five original moods with eight and converts existing entries.
alter table public.journal_entries
  drop constraint journal_entries_mood_check;

-- Converting a mood is not an edit by the writer, so updated_at is preserved.
alter table public.journal_entries disable trigger journal_entries_updated_at;

update public.journal_entries
set mood = case mood
  when 'great' then 'excited'
  when 'good' then 'happy'
  when 'okay' then 'neutral'
  when 'low' then 'sad'
  when 'rough' then 'frustrated'
end
where mood in ('great', 'good', 'okay', 'low', 'rough');

alter table public.journal_entries enable trigger journal_entries_updated_at;

alter table public.journal_entries
  add constraint journal_entries_mood_check check (
    mood in (
      'happy', 'sad', 'calm', 'frustrated',
      'tired', 'excited', 'anxious', 'neutral'
    )
  );
