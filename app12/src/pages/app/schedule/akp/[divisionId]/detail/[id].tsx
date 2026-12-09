import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import AkpDetailScreen from "@app/presentation/screens/app/schedule/akp/akp-id";
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'
import { getDateTimeArrayIndo } from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(AkpDetailScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string, dateAKP: string }
  const akpId = query.id
  const Akp = db.ePlantation.akp?.akponDetail.data
  const dateAKP = query?.dateAKP
  const { data, error, loading } = db.ePlantation.division.divisionDetail
  const divisionId = data?.id
  const date = query.dateAKP?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[1]}-${date[2]}` : undefined
  const getDateBkm = (dateInd === undefined) ? '' : getDateTimeArrayIndo(dateInd)[1]
  useEffect(() => {
    if (akpId) {
      events.ePlantation.akp.getAkponDetail({ id: akpId })
    }
    if (divisionId && dateAKP) {
      events.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [akpId, divisionId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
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
        },
        {
          key: Akp?.id || 'detail',
          name: Akp?.numberAkp || 'Detail',
          href: routes.detailAkp
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
