import CensusesScreen from '@app/presentation/screens/app/schedule/censuses'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(CensusesScreen))({
  breadcrumbs: [
    {
      key: 'schedule',
      name: 'Rencana',
      href: routes.schedule
    },
    {
      key: 'censuses',
      name: 'Pilih Sensus',
      href: routes.censuses
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))