import withSidebar from "@app/presentation/utils/with-sidebar";
import React, { useEffect } from 'react'
import routes from "@app/presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import BKMTakeCareListScreen from "@app/presentation/screens/app/take-care/bkm-takecare/_components/bkm-list";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";
import isUndefined from "lodash/isUndefined";


const ComponentWithAppbar = withAppbar(withPageState(BKMTakeCareListScreen))({})

const ComponentWithDynamicBreadCrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { divisionId: string, dateBKMTakeCare: string }
  const getDateBKMTakeCare = q.dateBKMTakeCare?.split('-')
  const division = db.ePlantation.division.divisionDetail.data
  const divisionId = q.divisionId
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

  const titleBreadCrumbBKMTakeCareList = () => {
    if (isUndefined(q?.dateBKMTakeCare) || isUndefined(q?.divisionId)) {
      return `BKM Rawat`
    } else {
      return `BKM Rawat ${division?.name}`
    }
  }

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'take-care',
            name: 'Rawat',
            href: routes.takeCare
          },
          {
            key: 'bkmRawat',
            name: 'Pilih BKM Rawat',
            href: routes.bkmRawat
          },
          {
            key: 'bkmRawatList',
            name: `${titleBreadCrumbBKMTakeCareList()}`,
            href: `${routes.getBMKRawatUrl(q?.divisionId, q?.dateBKMTakeCare)}`
          }
        ]
      }
    />
  )

}

export default withSession(withSidebar(ComponentWithDynamicBreadCrumb))