import withSidebar from "@app/presentation/utils/with-sidebar";
import React, { useEffect } from 'react'
import routes from "@app/presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import * as _ from 'lodash'
import OfficialReportListScreen from "@app/presentation/screens/app/news/official-report/_components/official-report-list";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";


const ComponentWithAppbar = withAppbar(withPageState(OfficialReportListScreen))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, year: string, month: string }
  const division = db.ePlantation.division.divisionDetail.data
  const divisionId = q.divisionId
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
            key: 'news',
            name: 'Berita Acara',
            href: routes.news
          },
          {
            key: 'officialReportList',
            name: `${division?.organization?.name || ''} - ${division?.name || ''} - ${q?.month} ${q?.year}`,
            href: routes.getOfficialReportUrl(divisionId, q.year, q.month)
          }
        ]
      }
    />
  )

}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))