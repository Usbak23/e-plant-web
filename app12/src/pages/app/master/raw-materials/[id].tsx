import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import RawMaterialScreen from '@presentation/screens/app/master/raw-materials/raw-material'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'

const ComponentWithAppbar = withAppbar(withPageState(RawMaterialScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const rawMaterialId = query.id
  const rawMaterial = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  useEffect(() => {
    if (rawMaterialId) {
      events.ePlantation.rawMaterial.getRawMaterialDetail({ id: rawMaterialId }).unwrap()
    }
  }, [rawMaterialId])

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
            key: 'rawMaterial',
            name: 'Material',
            href: routes.rawMaterials
          },
          {
            key: rawMaterial?.id || '#',
            name: rawMaterial?.name || 'Detail',
            href: routes.detailRawMaterial
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))