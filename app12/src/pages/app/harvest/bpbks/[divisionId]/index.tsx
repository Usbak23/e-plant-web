import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import {useSelector} from "react-redux";
import events from "@domain/redux/events";
import toNumber from 'lodash/toNumber'
import ListBPBKSScreen from '@app/presentation/screens/app/harvest/bpbks/list-bpbks'
import {useRouter} from "next/router";
import {RootState} from "@domain/redux/store";
import React, {useEffect} from 'react'
import {months} from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(ListBPBKSScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as {divisionId: string, dateBpbks: string, foremanId: string}
  const divisionId = query.divisionId || ''
  const getDateBPKBS = query.dateBpbks?.split('-') || ''
  const division = db.ePlantation.division.divisionDetail?.data
  const numberMonth = toNumber(getDateBPKBS[1]) - 1
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({id: divisionId})
    }

    if (query?.foremanId) {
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
            key: 'bpbks',
            name: 'Pilih BPBKS',
            href: routes.bpbks
          },
          {
            key: division?.id || '#',
            name: `${division?.organization?.name || ''}  ${division ? ` - ${division?.name} - ` : ''} ${getDateBPKBS[2]} ${months[numberMonth]} ${getDateBPKBS[0]}`,
            href: routes.bkmDivision
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
