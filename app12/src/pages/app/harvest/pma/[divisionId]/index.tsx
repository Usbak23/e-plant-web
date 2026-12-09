import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import {useSelector} from "react-redux";
import events from "@domain/redux/events";
import ListPMAScreen from '@app/presentation/screens/app/harvest/pma/list-pma'
import {useRouter} from "next/router";
import {RootState} from "@domain/redux/store";
import React, {useEffect} from 'react'
import {getDateTimeArrayIndo} from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(ListPMAScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as {divisionId: string, datePMA: string, foremanId: string}
  const getDatePMA = getDateTimeArrayIndo(query?.datePMA)[1] || ''
  const division = db.ePlantation.division.divisionDetail?.data
  useEffect(() => {
    if (query?.divisionId) {
      events.ePlantation.division.getDivisionDetail({id: query?.divisionId})
    }

  }, [query?.divisionId])
  useEffect(() => {
    if (query.foremanId) {
      events.ePlantation.employee.getEmployeeDetail({userId: query?.foremanId}).unwrap()
    }
  }, [query?.foremanId])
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
            key: 'pma',
            name: 'Pilih PMA',
            href: routes.pma
          },
          {
            key: 'pma-list',
            name: `${division?.organization?.name || ''}  ${division ? ` - ${division?.name} - ` : ''} ${getDatePMA}`,
            href: routes.bkmDivision
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
