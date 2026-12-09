import RKTScreen from '@app/presentation/screens/app/schedule/rkt'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(RKTScreen))({
  breadcrumbs: [
    {
      key: 'schedule',
      name: 'Rencana',
      href: routes.schedule
    },
    {
      key: 'rkt',
      name: 'Pilih RKT',
      href: routes.rkt
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))