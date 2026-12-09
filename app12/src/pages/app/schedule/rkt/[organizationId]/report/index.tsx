import RKTReportScreen from '@app/presentation/screens/app/schedule/rkt/rkt/_components/report'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { useEffect } from 'react'
import events from '@domain/redux/events'

const ComponentWithAppbar = withAppbar(withPageState(RKTReportScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { organizationId: string, year?: string }
  const years = new Date(query?.year || '')?.getFullYear()
  const organizationId = query.organizationId
  const organization = db.ePlantation.organization.organizationDetail?.data

  useEffect(() => {
    if (organizationId && !organization) {
      events.ePlantation.organization.getOrganizationDetail({ id: organizationId })
    }
  }, [organizationId, organization])
  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'schedule',
          name: 'Rencana',
          href: routes.schedule
        },
        {
          key: 'rkt',
          name: 'Pilih RKT',
          href: routes.rkt
        },
        {
          key: 'listRKT',
          name: `Rencana Kerja Tahunan - ${organization?.name || '-'} - ${years}`,
          href: routes.rkt + `/${organizationId}/?year=${query?.year}&status=draft`
        },
        {
          key: 'rkt-report',
          name: 'RKT Report',
          href: routes.getOrganizationRKTReportUrl(organizationId)
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))