import withSidebar from "@app/presentation/utils/with-sidebar";
import React, { useEffect } from 'react'
import routes from "@app/presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import { isUndefined, isNull } from "lodash";
import MyRequestDetailScreen from "@app/presentation/screens/app/request/list-request/request-id";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";


const ComponentWithAppbar = withAppbar(withPageState(MyRequestDetailScreen))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, year: string, month: string, requestId: string }
  const division = db.ePlantation.division.divisionDetail.data
  const { data, loading, error } = db.ePlantation?.myRequest?.myRequestsDetail
  const divisionId = q.divisionId
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
    if (q.requestId) {
      events.ePlantation.myRequest.getMyRequestDetail({ id: q?.requestId })
    }
  }, [divisionId])

  useEffect(() => {
    events.ePlantation.myRequest.clearStateGetMyRequestDetail()
  }, [])

  const titleBreadCrumbMyRequestList = () => {
    if (isUndefined(division?.organization?.name) || isNull(division?.organization?.name) || isUndefined(division?.name) || isUndefined(q.month) || isUndefined(q.year)) {
      return 'Daftar Permintaan Gudang'
    } else if (division || q.month || q.year) {
      return `${division?.organization?.name} - ${division?.name} - ${q?.month} ${q?.year}`
    }
  }

  const titleBreadCrumbMyRequestDetail = () => {
    if (isNull(data) || isUndefined(division?.organization?.name) || isUndefined(q.month) || isUndefined(q.year) || isUndefined(q.requestId)) {
      return `Detail Permintaan Gudang`
    } else if (data || q.requestId || q.month) {
      return `${data?.requestNumber} - ${division?.name}`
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
            key: 'listRequest',
            name: 'Daftar Permintaan Gudang',
            href: routes.requestList
          },
          {
            key: 'myRequestList',
            name: `${titleBreadCrumbMyRequestList()}`,
            href: routes.getRequestListRequestUrl(divisionId, q.year, q.month)
          },
          {
            key: 'myRequestId',
            name: `${titleBreadCrumbMyRequestDetail()}`,
            href: routes.getRequestListRequestDetailUrl(divisionId, q.requestId, q.year, q.month)
          }
        ]
      }
    />
  )

}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))