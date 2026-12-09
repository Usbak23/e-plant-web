import YieldScreen from '@app/presentation/screens/app/report/yield'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(YieldScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'yield',
      name: 'Yield',
      href: routes.yieldReport
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))