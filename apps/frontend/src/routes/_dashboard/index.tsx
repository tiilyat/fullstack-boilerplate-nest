import { createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '#/components/page-header'
import { PageLayout } from '#/components/page-layout'

export const Route = createFileRoute('/_dashboard/')({
  component: HomePage,
})

function HomePage() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Home' }]} />
      <PageLayout>
        <h1 className="text-2xl font-semibold">Home</h1>
      </PageLayout>
    </>
  )
}
