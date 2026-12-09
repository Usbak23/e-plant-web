import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import {useSelector} from "react-redux";
import events from "@domain/redux/events";
import BKMListScreen from "@app/presentation/screens/app/harvest/bkm/list-bkm";
import {useRouter} from "next/router";
import {RootState} from "@domain/redux/store";
import React, {useEffect} from 'react'
import {getDateTimeArrayIndo} from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(BKMListScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as {divisionId: string, dateBkm: string, foremanId: string}
  const date = query.dateBkm?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[1]}-${date[2]}` : undefined
  const divisionId = query.divisionId || ''
  const getDateBkm = (dateInd === undefined) ? '' : getDateTimeArrayIndo(dateInd)[1]
  const division = db.ePlantation.division.divisionDetail?.data
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({id: divisionId})
    }
    if (query.foremanId) {
      events.ePlantation.employee.getEmployeeDetail({userId: query.foremanId})
    }
  }, [divisionId, query?.foremanId])

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'harvest',
            name: 'Panen',
            href: routes.harvest
          },
          {
            key: 'bkm',
            name: 'Pilih BKM',
            href: routes.bkm
          },
          {
            key: division?.id || '#',
            name: `BKM ${division?.organization?.name || ''} ${division ? ` - ${division?.name} - ` : ''} ${getDateBkm}`,
            href: routes.bkmDivision
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
