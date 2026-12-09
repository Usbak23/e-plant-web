import DashboardScreen from '@app/presentation/screens/app/dashboard'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(DashboardScreen))({
  title: 'Dashboard',
  breadcrumbs: [
    {
      key: 'dashboard',
      name: 'Dashboard',
      href: routes.dashboard
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))