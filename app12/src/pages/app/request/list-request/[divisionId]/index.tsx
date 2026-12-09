import withSidebar from "@app/presentation/utils/with-sidebar";
import React, { useEffect } from 'react'
import routes from "@app/presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import { isUndefined } from 'lodash'
import MyRequestListScreen from "@app/presentation/screens/app/request/list-request/_components/request-list";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";


const ComponentWithAppbar = withAppbar(withPageState(MyRequestListScreen))({})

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


  const titleBreadCrumbMyRequestList = () => {
    if (isUndefined(division?.organization?.name) || isUndefined(division?.name) || isUndefined(q.month) || isUndefined(q.year)) {
      return 'Daftar Permintaan Gudang'
    } else if (division || q.month || q.year) {
      return `${division?.organization?.name} - ${division?.name} - ${q?.month} ${q?.year}`
    }
  }

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'request',
            name: 'Gudang',
            href: routes.request
          },
          {
            key: 'myRequest',
            name: 'Daftar Permintaan Gudang',
            href: routes.requestList
          },
          {
            key: 'myRequestList',
            name: `${titleBreadCrumbMyRequestList()}`,
            href: routes.getRequestListRequestUrl(divisionId, q.year, q.month)
          }
        ]
      }
    />
  )

}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))