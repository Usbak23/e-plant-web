import AkpDashboardScreen from '@app/presentation/screens/app/dashboard/akp'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(AkpDashboardScreen))({
  title: 'Dashboard AKP',
  breadcrumbs: [
    {
      key: 'dashboard',
      name: 'Dashboard',
      href: routes.dashboard
    },
    {
      key: 'akp',
      name: 'Dashboard AKP',
      href: routes.dashboardAkp
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))