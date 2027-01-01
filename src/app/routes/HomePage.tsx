import { PageHeader } from '../../components/ui/PageHeader'
import { SignedInUser } from '../../features/auth/components/SignedInUser'
import { ImportEntriesNotice } from '../../features/journal/components/ImportEntriesNotice'
import { JournalData } from '../../features/journal/components/JournalData'
import { JournalSummary } from '../../features/journal/components/JournalSummary'
import { QuickAdd } from '../../features/journal/components/QuickAdd'

export function HomePage() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <SignedInUser />
        <PageHeader title="Home" subtitle="A quiet place to note your day." />
      </div>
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
