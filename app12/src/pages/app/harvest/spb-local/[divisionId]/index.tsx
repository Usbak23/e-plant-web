import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import SPBLocalListScreen from '@app/presentation/screens/app/harvest/spb-local/list'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import React, { useEffect } from 'react'
import { months } from '@app/presentation/utils/data'
import events from '@domain/redux/events'
import toNumber from 'lodash/toNumber'

const ComponentWithAppbar = withAppbar(withPageState(SPBLocalListScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string; date: string }
  const divisionId = query.divisionId || ''
  const getDate = query.date?.split('-') || ''
  const division = db.ePlantation.division.divisionDetail?.data
  const numberMonth = toNumber(getDate[1]) - 1

  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        { key: 'harvest', name: 'Panen', href: routes.harvest },
        { key: 'spb-local', name: 'SPB Local', href: routes.spbLocal },
        {
          key: division?.id || '#',
          name: `${division?.organization?.name || ''} ${division ? ` - ${division?.name} - ` : ''} ${getDate[2]} ${months[numberMonth]} ${getDate[0]}`,
          href: '#',
        },
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
