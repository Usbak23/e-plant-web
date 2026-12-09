import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'
import withPageState from '@app/presentation/utils/with-page-state'
import RoleScreen from '@presentation/screens/app/master/roles/role'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'


const ComponentWithAppbar = withAppbar(withPageState(RoleScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const RoleId = query.id
  const role = db.user.role.roleDetail?.data

  useEffect(() => {
    if (RoleId) {
      events.user.role.getRoleDetail({ id: RoleId })
    }
  }, [RoleId])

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
            key: 'roles',
            name: 'Peran',
            href: routes.roles
          },
          {
            key: role?.id || '#',
            name: role?.name || 'Detail',
            href: routes.detailRole
          }
        ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
