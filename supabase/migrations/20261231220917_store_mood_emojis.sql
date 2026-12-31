-- Stores each mood as its emoji and label, such as '😊 Happy'.
alter table public.journal_entries
  drop constraint journal_entries_mood_check;

-- Converting a mood is not an edit by the writer, so updated_at is preserved.
alter table public.journal_entries disable trigger journal_entries_updated_at;

update public.journal_entries
set mood = case mood
  when 'happy' then '😊 Happy'
  when 'sad' then '😔 Sad'
  when 'calm' then '😌 Calm'
  when 'frustrated' then '😤 Frustrated'
  when 'tired' then '😴 Tired'
  when 'excited' then '🤩 Excited'
  when 'anxious' then '😰 Anxious'
  when 'neutral' then '😐 Neutral'
end;

alter table public.journal_entries enable trigger journal_entries_updated_at;

alter table public.journal_entries
  add constraint journal_entries_mood_check check (
    mood in (
      '😊 Happy', '😔 Sad', '😌 Calm', '😤 Frustrated',
      '😴 Tired', '🤩 Excited', '😰 Anxious', '😐 Neutral'
    )
  );
