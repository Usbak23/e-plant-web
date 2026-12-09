import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import RKHTakeCareDetailScreen from '@app/presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/take-care/take-care-id/index'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import toNumber from 'lodash/toNumber'
import isUndefined from 'lodash/isUndefined'
import { useEffect } from 'react'
import events from '@domain/redux/events'
import { months } from '@app/presentation/utils/data'

const ComponentWithAppbar = withAppbar(withPageState(RKHTakeCareDetailScreen))({})
const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, rkhId: string, takeCareId: string, noRKH: string }
  const divisionId = query.divisionId
  const rkhDetail = db.ePlantation.rkh.rkhDetail?.data
  const dateRkh = rkhDetail?.rkh?.dateRkh?.split('T')[0]
  const yearBreadCrumbs = dateRkh?.split('-')[0]
  const monthBreadCrumbs = months[toNumber(dateRkh?.split('-')[1]) - 1]
  const dataRouter = router.asPath.split('/')
  const dataId = dataRouter[dataRouter.length - 2]
  const urlNoRKH = dataRouter[dataRouter.length - 1]
  const detailRKHTakeCare = db.ePlantation.rkhTakeCare.getRKHTakeCareDetail.data
  useEffect(() => {
    if (dataId) [
      events.ePlantation.rkhTakeCare.getRKHTakeCareDetail({ id: dataId })
    ]
  }, [dataId])
  useEffect(() => {
    if (query?.divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])
  useEffect(() => {
    if (query?.rkhId) {
      events.ePlantation.rkh.getRKHDetail({ id: query?.rkhId })
    }
  }, [query?.rkhId])

  const titleBreadCrumpRKHGeneral = () => {
    if (isUndefined(yearBreadCrumbs) || isUndefined(monthBreadCrumbs)) {
      return '- Umum'
    } else {
      return `- ${monthBreadCrumbs} ${yearBreadCrumbs}`
    }
  }

  const titleBreadCrumpRKHDays = () => {
    if (isUndefined(rkhDetail?.rkh?.numberRkh)) {
      return 'RKH - Harian'
    } else {
      return `${rkhDetail?.rkh?.numberRkh}`
    }
  }

  const titleRKHTakeCareDetail = () => {
    if (isUndefined(detailRKHTakeCare?.subActivity)) {
      return 'RKH Rawat Detail'
    } else if (detailRKHTakeCare) {
      return `RKH - ${detailRKHTakeCare?.subActivity?.name} ${detailRKHTakeCare?.block?.code}`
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
            href: routes.getDivisionRKHUrl(divisionId, yearBreadCrumbs!, monthBreadCrumbs!)
          },
          {
            key: 'rkh-harian',
            name: `${titleBreadCrumpRKHDays()}`,
            href: routes.getRKHDaysUrl(divisionId, query?.rkhId!, urlNoRKH!)
          },
          {
            key: 'rkh-rawat-detail',
            name: `${titleRKHTakeCareDetail()}`
            // href: routes.getRKHTakeCareDetailUrl()
          }
        ]
      }
    />
  )
}

const Page = withSession(withSidebar(ComponentWithDynamicBreadCrumb)) as any
export default Page

