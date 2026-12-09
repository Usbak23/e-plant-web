import RKHScreen from '@app/presentation/screens/app/schedule/rkh'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(RKHScreen))({
  breadcrumbs: [
    {
      key: 'schedule',
      name: 'Rencana',
      href: routes.schedule
    },
    {
      key: 'rkh',
      name: 'Pilih RKH',
      href: routes.rkh
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))