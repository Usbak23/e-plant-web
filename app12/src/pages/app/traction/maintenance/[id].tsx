import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import {useRouter} from 'next/router'
import React, {useEffect} from 'react'
import {RootState} from '@domain/redux/store'
import events from '@domain/redux/events'
import {useSelector} from 'react-redux'
import MaintenanceDetail from '@app/presentation/screens/app/traction/maintenance/detail'
const ComponentWithAppbar = withAppbar(withPageState(MaintenanceDetail))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as {id: string}
  const maintenanceId = query.id
  const dataDetail = db.ePlantation.itemMaintenance.itemMaintenanceDetail.data
  useEffect(() => {
    if (maintenanceId) {
      events.ePlantation.item.maintenance.getItemMaintenanceDetail({id: maintenanceId})
    }
  }, [maintenanceId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'maintenance',
          name: 'Maintenance',
          href: routes.maintenance
        },
        {
          key: dataDetail?.id || '#',
          name: dataDetail?.subActivity?.name || 'Detail',
          href: routes.detailMaintenance
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))