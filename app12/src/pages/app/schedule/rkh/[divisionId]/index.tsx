import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import RKHScreen from '@app/presentation/screens/app/schedule/rkh/rkhmonth/index'
import { RootState } from '@domain/redux/store'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import events from '@domain/redux/events'
import { useRouter } from 'next/router'
import * as _ from 'lodash'
import isUndefined from 'lodash/isUndefined'

const ComponentWithAppbar = withAppbar(withPageState(RKHScreen))({})
const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, month: string, year: string }
  const divisionId = query?.divisionId
  const divisionDetail = db.ePlantation.division.divisionDetail.data
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

  const titleBreadCrumpRKHGeneal = () => {
    if (isUndefined(query.year) || isUndefined(query.month)) {
      return 'RKH - Umum'
    } else if (query.year || query.month) {
      return `RKH - ${query.month} ${query.year}`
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
          key: 'rkh',
          name: 'Pilih RKH',
          href: routes.rkh
        },
        {
          key: 'rkh-bulanan',
          name: `${titleBreadCrumpRKHGeneal()}`,
          href: routes.getDivisionRKHUrl(divisionId, query?.year, query?.month)
        }
      ]}
    />
  )
}

const Page = withSession(withSidebar(ComponentWithDynamicBreadCrumb)) as any

export default Page
