import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import RKHScreen from '@app/presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/harvest/harvest-id/index'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { useEffect } from 'react'
import events from '@domain/redux/events'
import { months } from '@app/presentation/utils/data'
import _ from 'lodash'

const ComponentWithAppbar = withAppbar(withPageState(RKHScreen))({})
const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, rkhId: string, harvestId: string, noRkh: string }
  const rkhDetail = db.ePlantation.rkh.rkhDetail?.data
  const dateRkh = rkhDetail?.rkh?.dateRkh?.split('T')[0]
  const dataRouter = router.asPath.split('/')
  const dataId = dataRouter[dataRouter.length - 2]
  const urlNoRKH = dataRouter[dataRouter.length - 1]
  const { data } = db.ePlantation.rkhHarvest.RKHHarvestDetail

  const yearBreadCrumbs = dateRkh?.split('-')[0]
  const monthBreadCrumbs = months[_.toNumber(dateRkh?.split('-')[1]) - 1]
  useEffect(() => {
    if (dataId) {
      events.ePlantation.rkhHarvest.getRKHHarvestDetail({ id: dataId })
    }
  }, [dataId])
  useEffect(() => {
    if (query?.divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: query?.divisionId })
    }
  }, [query?.divisionId])

  const titleBreadCrumpRKHGeneral = () => {
    if (_.isUndefined(yearBreadCrumbs) || _.isUndefined(monthBreadCrumbs)) {
      return `- Umum`
    } else {
      return `- ${monthBreadCrumbs} ${yearBreadCrumbs}`
    }
  }

  const titleBreadCrumpRKHDays = () => {
    if (_.isUndefined(rkhDetail?.rkh?.numberRkh)) {
      return 'RKH - Harian'
    } else {
      return `${rkhDetail?.rkh?.numberRkh}`
    }
  }

  const titleRKHHarvestDetail = () => {
    if (_.isUndefined(data?.subActivity)) {
      return 'RKH Panen Detail'
    } else if (!_.isUndefined(data?.subActivity)) {
      return `RKH - ${data?.subActivity} ${_.isUndefined(data?.akp?.block?.code) ? '' : `${data?.akp?.block?.code}`}`
    }
  }

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'schedule',
            name: 'Rencana',
            href: routes.schedule
          },
          {
            key: 'rkh',
            name: 'Pilih RKH',
            href: routes.rkh,
          },
          {
            key: 'rkh-bulanan',
            name: `RKH ${titleBreadCrumpRKHGeneral()}`,
            href: routes.getDivisionRKHUrl(query?.divisionId, yearBreadCrumbs!, monthBreadCrumbs!)
          },
          {
            key: 'rkh-harian',
            name: `${titleBreadCrumpRKHDays()}`,
            href: routes.getRKHDaysUrl(query?.divisionId, query?.rkhId!, urlNoRKH!)
          },
          {
            key: 'rkh-panen-detail',
            name: `${titleRKHHarvestDetail()}`
          }
        ]
      }
    />
  )
}

const Page = withSession(withSidebar(ComponentWithDynamicBreadcrumb)) as any
export default Page

