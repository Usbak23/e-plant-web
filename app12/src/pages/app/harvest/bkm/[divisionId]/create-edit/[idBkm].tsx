import RktCreateEditHorizontalStepper from '@app/presentation/screens/app/harvest/bkm/create-edit/index'
import React, { useEffect } from 'react'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import { useSelector } from "react-redux"
import { useRouter } from "next/router"
import { RootState } from "@domain/redux/store"
import events from "@domain/redux/events";
import _ from "lodash";
import { GetStaticPropsContext } from 'next'
import { months } from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(RktCreateEditHorizontalStepper))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { divisionId: string, dateBkm: string }
  const divisionId = query.divisionId || ''
  const getDateBkm = query.dateBkm?.split('\/') || ''
  const division = db.ePlantation.division.divisionDetail?.data
  const numberMonth = _.toNumber(getDateBkm[0]) - 1
  useEffect(() => {
    if (divisionId) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])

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
            name: `BKM ${division?.organization?.name || ''} ${division?.id ? '-' : ''} ${getDateBkm[1]} ${months[numberMonth]} ${getDateBkm[2]}`,
            href: routes.getDivisionBKMUrl(divisionId, query?.dateBkm)
          },
          {
            key: 'create',
            name: 'Edit BKM',
            href: routes.creatBkm
          }
        ]
      }
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))