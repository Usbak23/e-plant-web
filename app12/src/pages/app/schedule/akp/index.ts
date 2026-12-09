import AKPScreen from '@app/presentation/screens/app/schedule/akp'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(AKPScreen))({
  breadcrumbs: [
    {
      key: 'schedule',
      name: 'Rencana',
      href: routes.schedule
    },
    {
      key: 'akp',
      name: 'Pilih AKP',
      href: routes.akp
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))