import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import OrganizationDivisionScreen from "@app/presentation/screens/app/master/organizations/organizationId/index"
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'

const ComponentWithAppbar = withAppbar(withPageState(OrganizationDivisionScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const organizationId = query.id
  const organization = db.ePlantation.organization.organizationDetail?.data

  useEffect(() => {
    if (organizationId) {
      events.ePlantation.organization.getOrganizationDetail({ id: organizationId })
    }
  }, [organizationId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'organizations',
          name: 'Organisasi',
          href: routes.organizations
        },
        {
          key: organization?.id || '#',
          name: organization?.name || 'Detail',
          href: routes.detailOrganization
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))