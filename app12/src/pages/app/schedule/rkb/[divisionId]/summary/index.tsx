import RKBReportScreen from '@app/presentation/screens/app/schedule/rkb/_components/summary'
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
import * as _ from 'lodash'

const ComponentWithAppbar = withAppbar(withPageState(RKBReportScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, year?: string, month?: string }
  const divisionId = query.divisionId
  const division = db.ePlantation.division.divisionDetail?.data

  useEffect(() => {
    if (divisionId && !division) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId, division])

  const titleBreadCrumpRKBSummary = () => {
    if (_.isUndefined(division?.name) || _.isUndefined(query?.year)) {
      return `divisi`
    } else {
      return `${division?.name} - ${query?.year}`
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
          key: 'rkb',
          name: 'Pilih RKB',
          href: routes.rkb
        },
        {
          key: 'detailYear',
          name: `${titleBreadCrumpRKBSummary()}`,
          href: routes.getOrganizationRKBUrl(divisionId, query?.year, query?.month),
        },
        {
          key: 'rkt-report',
          name: 'Lihat RKB',
          href: routes.getOrganizationRKTReportUrl(divisionId)
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))