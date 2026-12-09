import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import _ from "lodash";
import AKPListTableScreen from '@app/presentation/screens/app/schedule/akp/_components/list-table-card-div-akp'
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";
import React, { useEffect, useContext } from 'react'
import { getDateTimeArrayIndo } from "@app/presentation/utils/data";
import AkpTableContext, { AkpTableContextType } from "@app/presentation/screens/app/schedule/akp/context";

const ComponentWithAppbar = withAppbar(withPageState(AKPListTableScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const context = useContext<AkpTableContextType>(AkpTableContext)
  const limit = context.state?.params?.limit || 10
  const page = context?.state?.params?.page || 0
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, dateAKP: string }
  const date = query.dateAKP?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[1]}-${date[2]}` : undefined
  const divisionId = query.divisionId || ''
  const dateAKP = query?.dateAKP
  const getDateBkm = (dateInd === undefined) ? '' : getDateTimeArrayIndo(dateInd)[1]
  const { data, error, loading } = db.ePlantation.division.divisionDetail
  useEffect(() => {
    if (divisionId && dateAKP) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId, dateAKP])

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
            key: 'akp',
            name: 'Pilih AKP',
            href: routes.akp
          },
          {
            key: data?.id || '#',
            name: `AKP ${data?.organization?.name || ''} ${data ? ` - ${data?.name} - ` : ''} ${getDateBkm}`,
            href: routes.getAKPByDivisionAndDateUrl(divisionId, dateAKP)
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
