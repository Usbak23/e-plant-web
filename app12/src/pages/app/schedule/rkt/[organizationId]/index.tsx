import dynamic from 'next/dynamic'
import withPageState from "@app/presentation/utils/with-page-state";
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'
import TableSkeleton from '@app/presentation/components/table-skeleton'

// Disable SSR untuk RKT Screen
const RKTScreen = dynamic(
  () => import('@app/presentation/screens/app/schedule/rkt/rkt/index'),
  { 
    ssr: false,
    loading: () => (
      <div style={{ padding: '20px' }}>
        <TableSkeleton rows={15} columns={6} />
      </div>
    )
  }
)

const ComponentWithAppbar = withAppbar(withPageState(RKTScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string, year: string }
  const year = query?.year ? new Date(query?.year || '')?.getFullYear() : ''
  const organization = db.ePlantation.organization.organizationDetail?.data

  useEffect(() => {
    if (query.id) {
      events.ePlantation.organization.getOrganizationDetail({ id: query.id })
    }
  }, [query.id])

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'schedule',
            name: 'Rencana ',
            href: routes.schedule
          },
          {
            key: 'rkt',
            name: 'Pilih RKT',
            href: routes.rkt
          },
          {
            key: organization?.id,
            name: `Rencana Kerja Tahunan - ${organization?.name || ''} - ${year}` || 'Organization Detail',
            href: routes.employeeAttendances
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))