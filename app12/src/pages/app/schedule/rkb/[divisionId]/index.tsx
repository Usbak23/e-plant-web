import RKBListScreen from '@app/presentation/screens/app/schedule/rkb/_components/list-rkb/index'
import withPageState from "@app/presentation/utils/with-page-state";
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'
import * as _ from 'lodash'

const ComponentWithAppbar = withAppbar(withPageState(RKBListScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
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

  const titleBreadCrumbDivision = () => {
    if (_.isUndefined(divisionDetail?.name) || (_.isUndefined(query.month)) || (_.isUndefined(query.year))) {
      return `RKB - Divisi`
    } else {
      return `RKB - ${divisionDetail?.name} - ${query?.month} - ${query?.year}`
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
            key: 'rkb',
            name: 'Pilih RKB',
            href: routes.rkb
          },
          {
            key: divisionDetail?.id || 'list-rkb',
            name: `${titleBreadCrumbDivision()}`,
            href: routes.rkb + `/${divisionDetail?.id}/?year=${query?.year}&month=${query?.month}`
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))