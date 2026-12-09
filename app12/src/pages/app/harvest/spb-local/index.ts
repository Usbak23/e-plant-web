import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import SPBLocalScreen from '@app/presentation/screens/app/harvest/spb-local'

const ComponentWithAppbar = withAppbar(withPageState(SPBLocalScreen))({
  breadcrumbs: [
    { key: 'harvest', name: 'Panen', href: routes.harvest },
    { key: 'spb-local', name: 'SPB Local', href: routes.spbLocal },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))
