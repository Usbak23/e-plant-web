import RKBCreateEditHorizontalStepper from '@app/presentation/screens/app/schedule/rkb/_components/create-edit-page'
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

const ComponentWithAppbar = withAppbar(withPageState(RKBCreateEditHorizontalStepper))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, month: string, year: string, rkbId: string }
  const divisionId = q?.divisionId
  const divisionDetail = db.ePlantation.division.divisionDetail.data
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

  const titleBreadCrumpRKBCreateEdit = () => {
    if (_.isUndefined(divisionDetail?.name)) {
      return `RKB - create-edit - ${q?.month} - ${q.year}`
    } else {
      return `RKB - ${divisionDetail?.name} - ${q?.month} - ${q?.year}`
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
          key: 'rkb-list',
          name: `${titleBreadCrumpRKBCreateEdit()}`,
          href: routes.rkb + `/${divisionDetail?.id}/?year=${q?.year}&month=${q?.month}`
        },
        {
          key: 'rkb-create',
          name: q?.rkbId ? 'Edit RKB' : 'Tambah RKB',
          href: routes.rkb + `/${divisionId}` + '/create/' + `?year=${q?.year}&month=${q.month}`
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))
