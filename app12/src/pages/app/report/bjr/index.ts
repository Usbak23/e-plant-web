import BJRPerBlockScreen from '@app/presentation/screens/app/report/bjr'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BJRPerBlockScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'bjr',
      name: 'BJR',
      href: routes.bjr
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))