import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'
import CapelScreen from '@app/presentation/screens/app/report/r-capel'


const ComponentWithAppbar = withAppbar(withPageState(CapelScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-capel',
      name: 'Kapel dan Pusingan',
      href: routes.rBmp
    },
  ]
})
export default withSession(withSidebar(ComponentWithAppbar))