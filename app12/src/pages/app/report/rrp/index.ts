import RRPScreen from '@app/presentation/screens/app/report/rrp'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(RRPScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'rrp',
      name: 'RRP (Rencana dan Realisasi Produk Harian)',
      href: routes.rrp
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))