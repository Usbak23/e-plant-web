import WageScreen from '@app/presentation/screens/app/report/wage'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(WageScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'wage',
      name: 'Upah Karyawan',
      href: routes.wage
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))