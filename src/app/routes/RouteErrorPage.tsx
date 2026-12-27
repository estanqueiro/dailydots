import { buttonStyles } from '../../components/ui/buttonStyles'
import { PageHeader } from '../../components/ui/PageHeader'

export function RouteErrorPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-12">
      <PageHeader
        title="Something went wrong"
        subtitle="Your saved entries have not been changed."
      />
      <a href="/" className={`${buttonStyles()} self-start`}>
        Reload the journal
      </a>
    </main>
  )
}
