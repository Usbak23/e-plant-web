import withSidebar from "@app/presentation/utils/with-sidebar";
import React, { useEffect } from 'react'
import routes from "@app/presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import * as _ from 'lodash'
import OfficialReportDetailScreen from "@app/presentation/screens/app/news/official-report/_components/detail-official-report";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";


const ComponentWithAppbar = withAppbar(withPageState(OfficialReportDetailScreen))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, officialReportId: string, year: string, month: string }
  const division = db.ePlantation.division.divisionDetail.data
  const divisionId = q.divisionId
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
    if (q.officialReportId) {
      events.ePlantation.officialReport.getOfficialReportDetail({ id: q.officialReportId })
    }
  }, [divisionId, q.officialReportId])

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
          },
          {
            key: 'officialReportId',
            name: `${division?.organization?.name || ''} - ${division?.name || ''} - ${q?.month} ${q?.year}`,
            href: routes.getOfficialDetailReportUlr(divisionId, q.officialReportId, q.year, q.month)
          }
        ]
      }
    />
  )

}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))