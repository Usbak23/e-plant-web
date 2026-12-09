import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import VehicleItemScreen from "@app/presentation/screens/app/master/tools-and-equipment/_components/item/VehicleItemId";
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'

const ComponentWithAppbar = withAppbar(withPageState(VehicleItemScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const itemId = query.id
  const { data, error, loading } = db.ePlantation?.item?.itemDetail

  useEffect(() => {
    if (itemId) {
      events.ePlantation.item.getItemDetail({ id: itemId })
    }
  }, [itemId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'item',
          name: 'item',
          href: routes.toolsAndEquipment
        },
        {
          key: data?.id || 'detail',
          name: data?.name || 'Detail',
          href: routes.detailItem
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))