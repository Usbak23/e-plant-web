import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import DetailScreen from "@app/presentation/screens/app/harvest/bkm/detail-bkm";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";
import React, { useEffect } from 'react'
import _ from "lodash";
import { getDateTimeArrayIndo } from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(DetailScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, id: string, dateBkm: string }
  const divisionId = query.divisionId || ''
  const division = db.ePlantation.division.divisionDetail?.data
  const detailBkm = db.ePlantation.bkm.bkmDetail?.data
  const dateBkm = detailBkm?.date ? getDateTimeArrayIndo(_.toString(detailBkm?.date))[1] : ""
  const bkmDate = _.toString(detailBkm?.date).split('-')
  const dateInBkm = bkmDate[2]?.split('').splice(0, 2).join('')
  const bkmToDate = `${bkmDate[1]}/${dateInBkm}/${bkmDate[0]}`
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }

    if (query?.id) {
      events.ePlantation.bkm.getBkmDetail({ id: query?.id })
    }
  }, [divisionId, query?.id])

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
            name: 'Buku Kerja Mandor',
            href: routes.bkm
          },
          {
            key: division?.id || '#',
            name: `BKM ${division?.organization?.name || ''} ${dateBkm}`,
            href: routes.bkm + `/${divisionId}?dateBkm=${bkmToDate}`
          },
          {
            key: division?.id || 'detail',
            name: `${detailBkm?.foreman?.name || ''} - ${detailBkm?.foreman?.nip || ''}` || '',
            href: routes.detailBkm
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))