import dynamic from 'next/dynamic'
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
import { isNull, isUndefined } from 'lodash'
import TableSkeleton from '@app/presentation/components/table-skeleton'

// Disable SSR untuk RKT Detail
const RKTDetailScreen = dynamic(
  () => import('@app/presentation/screens/app/schedule/rkt/rkt/_components/detail'),
  { 
    ssr: false,
    loading: () => (
      <div style={{ padding: '20px' }}>
        <TableSkeleton rows={10} columns={5} />
      </div>
    )
  }
)

const ComponentWithAppbar = withAppbar(withPageState(RKTDetailScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { organizationId: string, rktId: string, year: string }
  const years = new Date(query?.year || '')?.getFullYear()
  const organizationId = query.organizationId
  const organization = db.ePlantation.organization.organizationDetail?.data
  const rktId = query.rktId
  const rktDetail = db.ePlantation.rkt.getdetailRktStatus?.data

  useEffect(() => {
    if (organizationId) {
      events.ePlantation.organization.getOrganizationDetail({ id: organizationId })
    }
  }, [organizationId])

  useEffect(() => {
    if (rktId && !rktDetail) {
      events.ePlantation.rkt.getdetailRkt({ id: rktId })
    }
  }, [rktId, rktDetail])

  useEffect(() => {
    events.ePlantation.organization.clearStateGetOrganizationDetail()
    events.ePlantation.rkt.clearStateRktDetail()
  }, [])

  const listBCTitle = () => {
    if (isUndefined(organization?.name)) {
      return `List RKT`
    } else if (organization?.name) {
      return `Rencana Kerja Tahunan - ${organization?.name || ''}` + ` - ${years}`
    }
  }


  const detailBCTitle = () => {
    if (isUndefined(rktDetail?.subActivity?.name) || isUndefined(rktDetail?.year)) {
      return `RKT Detail`
    } else if (rktDetail?.subActivity?.name) {
      return `RKT ${rktDetail.subActivity.name} - ${rktDetail.year}`
    }
  }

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
          key: 'rkt-detail',
          name: `${detailBCTitle()}`,
          href: routes.rkt + `/${organizationId}/update/${rktId}/?year=${query.year}`
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))

