import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import MonitoringTPHScreen from '@app/presentation/screens/app/harvest/monitoring-tph'

const ComponentWithAppbar = withAppbar(withPageState(MonitoringTPHScreen))({
  breadcrumbs: [
    {
      key: 'harvest',
      name: 'Panen',
      href: routes.harvest
    },
    {
      key: 'monitoring-tph',
      name: 'Monitoring TPH',
      href: routes.monitoringTph
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))
