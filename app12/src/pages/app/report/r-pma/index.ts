import PMAScreen from '@app/presentation/screens/app/report/r-pma'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(PMAScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'pma',
      name: 'Laporan PMA',
      href: routes.rPma
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))