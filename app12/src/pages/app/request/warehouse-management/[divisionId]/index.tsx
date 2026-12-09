import withSidebar from "@app/presentation/utils/with-sidebar";
import React, { useEffect } from 'react'
import routes from "@app/presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import { isUndefined } from "lodash";
import ListCardWarehouseManagementScreen from "@app/presentation/screens/app/request/warehouse-management/_components/list-card-warehouse-management/index";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";

const ComponentWithAppbar = withAppbar(withPageState(ListCardWarehouseManagementScreen))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, year: string, month: string }
  const division = db.ePlantation?.division?.divisionDetail?.data
  const divisionId = q?.divisionId
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division?.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

  const titlBreadCrumbWarehouseManagementListCard = () => {
    if (isUndefined(division?.organization?.name) || isUndefined(division?.name) || isUndefined(q.month) || isUndefined(q.year)) {
      return 'List Manajemen Gudang'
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
            name: 'Permintaan',
            href: routes.request
          },
          {
            key: 'management-warehouse',
            name: 'Pilih Manajemen Gudang',
            href: routes.warehouseManagement
          },
          {
            key: 'management-wareHouse-list-card',
            name: `${titlBreadCrumbWarehouseManagementListCard()}`,
            href: routes.getWarehouseManangementListCardUrl(divisionId, q?.year, q?.month)
          }
        ]
      }
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))