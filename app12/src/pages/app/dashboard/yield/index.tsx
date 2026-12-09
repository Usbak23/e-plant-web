import YieldDashboardScreen from '@app/presentation/screens/app/dashboard/yield'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(YieldDashboardScreen))({
  title: 'Dashboard Yield',
  breadcrumbs: [
    {
      key: 'dashboard',
      name: 'Dashboard',
      href: routes.dashboard
    },
    {
      key: 'yield',
      name: 'Dashboard Yield',
      href: routes.dashboardYield
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))