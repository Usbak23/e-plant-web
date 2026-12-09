import PKSTonnageScreen from '@app/presentation/screens/app/report/r-pks-tonnage'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(PKSTonnageScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-pks-tonnage',
      name: 'Tonase PKS',
      href: routes.rPksTonnage
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))