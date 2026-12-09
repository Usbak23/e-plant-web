import GardenTonnageScreen from '@app/presentation/screens/app/report/r-garden-tonnage'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(GardenTonnageScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-garden-tonnage',
      name: 'Tonase Kebun',
      href: routes.rGardenTonnage
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))