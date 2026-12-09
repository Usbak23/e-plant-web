import CensusScreen from '@presentation/screens/app/schedule/censuses/censuses/census'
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

const ComponentWithAppbar = withAppbar(withPageState(CensusScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, month: string, year: string }
  const divisionId = q?.divisionId
  const divisionDetail = db.ePlantation.division.divisionDetail.data
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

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
            key: 'Census',
            name: 'Pilih Sensus',
            href: routes.censuses
          },
          {
            key: 'Census',
            name: 'Sensus',
            href: routes.censuses + "/" + divisionId+"/?year="+q?.year
          },
          {
            key: 'detailCensus',
            name: 'Detail Sensus',
            href: routes.censuses + "/" + divisionId+"/?year="+q?.year
          },
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))