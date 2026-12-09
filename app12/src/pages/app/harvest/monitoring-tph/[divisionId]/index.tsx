import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import MonitoringTPHListScreen from '@app/presentation/screens/app/harvest/monitoring-tph/list'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import React, { useEffect } from 'react'
import { months } from '@app/presentation/utils/data'
import events from '@domain/redux/events'
import toNumber from 'lodash/toNumber'

const ComponentWithAppbar = withAppbar(withPageState(MonitoringTPHListScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string; month: string; year: string }
  const divisionId = query.divisionId || ''
  const division = db.ePlantation.division.divisionDetail?.data
  const numberMonth = toNumber(query.month) - 1

  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        { key: 'harvest', name: 'Panen', href: routes.harvest },
        { key: 'monitoring-tph', name: 'Monitoring TPH', href: routes.monitoringTph },
        {
          key: division?.id || '#',
          name: `${division?.organization?.name || ''} ${division ? ` - ${division?.name} - ` : ''} ${months[numberMonth]} ${query.year}`,
          href: '#',
        },
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
