import RolesScreen from '@app/presentation/screens/app/master/roles'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import withAppbar from '@presentation/utils/with-appbar'
import routes from '@presentation/Routes'

const ComponentWithAppbar = withAppbar(withPageState(RolesScreen))({
  breadcrumbs: [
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
  ]
})
export default withSession(withSidebar(ComponentWithAppbar))
