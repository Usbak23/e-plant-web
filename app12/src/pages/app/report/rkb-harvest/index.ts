import RKBHarvestScreen from '@app/presentation/screens/app/report/rkb-harvest'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(RKBHarvestScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'rkb-harvest',
      name: 'RKB Panen',
      href: routes.rkbHarvestReport
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))