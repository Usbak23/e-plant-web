import BMPScreen from '@app/presentation/screens/app/report/r-bmp'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BMPScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-BMP',
      name: 'Monitoring Pemupukan',
      href: routes.rBmp
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))