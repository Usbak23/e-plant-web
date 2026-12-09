import BjrDashboardScreen from '@app/presentation/screens/app/dashboard/bjr'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BjrDashboardScreen))({
  title: 'Dashboard BJR',
  breadcrumbs: [
    {
      key: 'dashboard',
      name: 'Dashboard',
      href: routes.dashboard
    },
    {
      key: 'bjr',
      name: 'BJR',
      href: routes.dashboardBjr
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))