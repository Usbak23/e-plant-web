import RPMBReportScreen from '@app/presentation/screens/app/report/r-pmb'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(RPMBReportScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-pmb',
      name: 'R-PMB',
      href: routes.rPmb
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))