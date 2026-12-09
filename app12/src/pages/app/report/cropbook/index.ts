import CropBookScreen from '@app/presentation/screens/app/report/cropbook'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(CropBookScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'cropbook',
      name: 'Cropbook',
      href: routes.cropbook
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))