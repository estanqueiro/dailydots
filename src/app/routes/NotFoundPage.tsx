import { Link } from 'react-router'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { PageHeader } from '../../components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Link to="/" className={`${buttonStyles()} self-start`}>
        Back to Home
      </Link>
    </>
  )
}
