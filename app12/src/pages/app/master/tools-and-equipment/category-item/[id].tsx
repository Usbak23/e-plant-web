import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import CategoriItemDetailScreen from "@app/presentation/screens/app/master/tools-and-equipment/_components/category-item/category-item-id";
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'

const ComponentWithAppbar = withAppbar(withPageState(CategoriItemDetailScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const categoryItemId = query.id
  const categoryItem = db.ePlantation?.categoryItem?.categoryItemDetail?.data

  useEffect(() => {
    if (categoryItemId && categoryItemId !== 'undefined') {
      events.ePlantation?.categoryItem?.getCategoryItemDetail({ id: categoryItemId })
    }
  }, [categoryItemId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'item kategori',
          name: 'Item kategori',
          href: routes.toolsAndEquipment
        },
        {
          key: categoryItem?.id || 'detail',
          name: categoryItem?.name || 'Detail',
          href: routes.detailCategoryItem
        },
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))