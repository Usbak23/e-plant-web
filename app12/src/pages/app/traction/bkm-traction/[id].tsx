import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import {useRouter} from 'next/router'
import React, {useEffect} from 'react'
import {RootState} from '@domain/redux/store'
import events from '@domain/redux/events'
import {useSelector} from 'react-redux'
import BKMTractionDetail from '@app/presentation/screens/app/traction/bkm-traction/detail'

const ComponentWithAppbar = withAppbar(withPageState(BKMTractionDetail))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as {id: string}
  const bkmTractionId = query.id
  const dataDetail = db.ePlantation.itemCheckup.itemCheckupDetail.data
  useEffect(() => {
    if (bkmTractionId) {
      events.ePlantation.item.checkUp.getItemCheckupDetail({id: bkmTractionId})
    }
  }, [bkmTractionId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'bkm-traction',
          name: 'BKM Traksi',
          href: routes.bkmTraction
        },
        {
          key: dataDetail?.id || '#',
          name: dataDetail?.subActivity?.name || 'Detail',
          href: routes.detailBKMTraction
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))