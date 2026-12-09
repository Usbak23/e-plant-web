import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import _ from "lodash";
import TaxationistTableScreen from '@app/presentation/screens/app/schedule/taxations/_components/list-table-card-division-taxation'
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";
import React, { useEffect } from 'react'
import { getDateTimeArrayIndo } from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(TaxationistTableScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, dateHarvest: string }
  const date = query.dateHarvest?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[1]}-${date[2]}` : undefined
  const divisionId = query.divisionId || ''
  const dateHarvest = query?.dateHarvest
  const getDateBkm = (dateInd === undefined) ? '' : getDateTimeArrayIndo(dateInd)[1]
  const { data, error, loading } = db.ePlantation.division.divisionDetail
  useEffect(() => {
    if (divisionId && dateHarvest) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId, dateHarvest])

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
            key: 'taxation',
            name: 'Pilih Taksasi',
            href: routes.taxations
          },
          {
            key: data?.id || '#',
            name: `Taksasi ${data?.organization?.name || ''} ${data ? ` - ${data?.name} - ` : ''} ${getDateBkm}`,
            href: routes.getTaxationByDivisionAndDateUrl(divisionId, dateHarvest)
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
