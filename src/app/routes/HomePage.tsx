import { PageHeader } from '../../components/ui/PageHeader'
import { ImportEntriesNotice } from '../../features/journal/components/ImportEntriesNotice'
import { JournalData } from '../../features/journal/components/JournalData'
import { JournalSummary } from '../../features/journal/components/JournalSummary'
import { QuickAdd } from '../../features/journal/components/QuickAdd'

export function HomePage() {
  return (
    <>
      <PageHeader title="Home" subtitle="A quiet place to note your day." />
      <ImportEntriesNotice />
      <JournalData>
        {(entries) => (
          <>
            <QuickAdd entries={entries} />
            <JournalSummary entries={entries} />
          </>
        )}
      </JournalData>
    </>
  )
}
