import ProduksiDashboardScreen from '@app/presentation/screens/app/dashboard/produksi'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(ProduksiDashboardScreen))({
  title: 'Dashboard Produksi',
  breadcrumbs: [
    {
      key: 'dashboard',
      name: 'Dashboard',
      href: routes.dashboard
    },
    {
      key: 'produksi',
      name: 'Dashboard Produksi',
      href: routes.dashboardProduksi
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))