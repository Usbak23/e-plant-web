import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import RKHDayScreen from '@app/presentation/screens/app/schedule/rkh/rkhmonth/rkhday/index'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { useEffect } from 'react'
import events from '@domain/redux/events'
import _ from 'lodash'
import { months } from '@app/presentation/utils/data'

const ComponentWithAppbar = withAppbar(withPageState(RKHDayScreen))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, dataId: string }
  const divisionId = query?.divisionId
  const rkhDetail = db.ePlantation.rkh?.rkhDetail.data
  const dateRkh = rkhDetail?.rkh.dateRkh?.split('T')[0]
  const dataRouter = router.asPath.split('/')
  const dataId = dataRouter[dataRouter.length - 2]
  const urlNoRKH = dataRouter[dataRouter.length - 1]
  const rkhId = rkhDetail?.rkh?.id
  const noRkh = rkhDetail?.rkh?.numberRkh
  const yearBreadCrumbs = dateRkh?.split('-')[0]
  const monthBreadCrumbs = months[_.toNumber(dateRkh?.split('-')[1]) - 1]
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }

  }, [divisionId])
  useEffect(() => {
    if (dataId) {
      events.ePlantation.rkh.getRKHDetail({ id: dataId })
    }
  }, [dataId])

  const titleBreadcrumpRKHGeneral = () => {
    if (_.isUndefined(yearBreadCrumbs) || _.isUndefined(monthBreadCrumbs)) {
      return '- Umum'
    } else if (yearBreadCrumbs || monthBreadCrumbs) {
      return `- ${monthBreadCrumbs} ${yearBreadCrumbs}`
    }
  }

  const titleBreadCrumpRKHDays = () => {
    if (_.isUndefined(rkhDetail?.rkh?.numberRkh)) {
      return `RKH - Harian`
    } else {
      return `${rkhDetail?.rkh?.numberRkh}`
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
          name: `RKH ${titleBreadcrumpRKHGeneral()}`,
          href: routes.getDivisionRKHUrl(divisionId, yearBreadCrumbs!, monthBreadCrumbs)
        },
        {
          key: 'rkh-harian',
          name: `${titleBreadCrumpRKHDays()}`,
          href: routes.getRKHDetailUrl(divisionId, dataId, noRkh!)
        }
      ]}
    />
  )
}

const Page = withSession(withSidebar(ComponentWithDynamicBreadCrumb)) as any

export default Page

