import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import BaseAndNormContent from '@app/presentation/screens/app/master/base-and-norm/content'
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";
import React, { useEffect } from 'react'

const ComponentWithAppbar = withAppbar(withPageState(BaseAndNormContent))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as { organizationId: string, year: string }
  const org = db?.ePlantation?.organization?.organizationDetail?.data
  useEffect(() => {
    if (q?.organizationId)
      events?.ePlantation?.organization?.getOrganizationDetail({ id: q?.organizationId })
  }, [q?.organizationId])

  return (
    <ComponentWithAppbar
      breadcrumbs={
        [
          {
            key: 'master',
            name: 'Master',
            href: routes.master
          },
          {
            key: 'base-and-norm',
            name: 'Pilih Basis',
            href: routes.baseAndNorm
          },
          {
            key: '#',
            name: `Basis ${org ? org?.name : ""} - ${q?.year}`,
            href: routes.baseAndNorm
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
