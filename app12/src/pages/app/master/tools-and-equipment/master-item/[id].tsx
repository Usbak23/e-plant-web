import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import MasterItemDetailScreen from "@app/presentation/screens/app/master/tools-and-equipment/_components/master-item/master-item-id";
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'

const ComponentWithAppbar = withAppbar(withPageState(MasterItemDetailScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const masterItemId = query.id
  const masterItem = db.ePlantation?.masterItem?.masterItemDetail?.data

  useEffect(() => {
    if (masterItemId) {
      events.ePlantation?.categoryItem?.getCategoryItemDetail({ id: masterItemId })
    }
  }, [masterItemId])

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'master',
            name: 'Data Master',
            href: routes.master
          },
          {
            key: 'master item',
            name: 'Master Item',
            href: routes.toolsAndEquipment
          },
          {
            key: masterItem?.id || 'detail',
            name: masterItem?.name || 'Detail',
            href: routes.detailMasterItem
          },
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))