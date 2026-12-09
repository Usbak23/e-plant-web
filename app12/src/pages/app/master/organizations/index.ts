import OrganizationsScreen from '@app/presentation/screens/app/master/organizations'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(OrganizationsScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'organization',
      name: 'Organisasi',
      href: routes.organizations
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))