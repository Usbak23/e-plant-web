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
import { Box, Skeleton } from '@mui/material'

// Disable SSR untuk RKT Update
const RktCreateEditHorizontalStepper = dynamic(
  () => import('@app/presentation/screens/app/schedule/rkt/rkt/_components/create-edit'),
  { 
    ssr: false,
    loading: () => (
      <Box sx={{ padding: 4 }}>
        <Skeleton variant="rectangular" width="100%" height={60} sx={{ mb: 3 }} />
        <Skeleton variant="rectangular" width="100%" height={400} />
      </Box>
    )
  }
)

const ComponentWithAppbar = withAppbar(withPageState(RktCreateEditHorizontalStepper))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { organizationId: string, rktId: string, year?: string }
  const organizationId = query.organizationId
  const organization = db.ePlantation.organization.organizationDetail?.data
  const rktId = query.rktId
  const rktDetail = db.ePlantation.rkt.getdetailRktStatus?.data

  useEffect(() => {
    if (organizationId && !organization) {
      events.ePlantation.organization.getOrganizationDetail({ id: organizationId })
    }
  }, [organizationId, organization])

  useEffect(() => {
    if (rktId && !rktDetail) {
      events.ePlantation.rkt.getdetailRkt({ id: rktId })
    }
  }, [rktId, rktDetail])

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
          name: `Rencana Kerja Tahunan - ${organization?.name || '-'}`,
          href: routes.rkt + `/${organizationId}/?year=${query?.year}&status=draft`
        },
        {
          key: 'rkt-update',
          name: 'Ubah RKT',
          href: routes.getOrganizationRktUpdateUrl(organizationId, rktId, query?.year)
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))