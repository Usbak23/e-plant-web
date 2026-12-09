import RKBScreen from '@app/presentation/screens/app/schedule/rkb'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(RKBScreen))({
  breadcrumbs: [
    {
      key: 'schedule',
      name: 'Rencana',
      href: routes.schedule
    },
    {
      key: 'rkb',
      name: 'Pilih RKB',
      href: routes.rkb
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))