import AKPReportScreen from '@app/presentation/screens/app/report/akp-report'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(AKPReportScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'akp',
      name: 'AKP',
      href: routes.akpReport
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))