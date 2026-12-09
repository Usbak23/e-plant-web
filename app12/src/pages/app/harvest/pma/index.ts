import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import PMAScreen from '@app/presentation/screens/app/harvest/pma'

const ComponentWithAppbar = withAppbar(withPageState(PMAScreen))({
  breadcrumbs: [
    {
      key: 'harvest',
      name: 'Panen',
      href: routes.harvest
    },
    {
      key: 'pma',
      name: 'Pilih PMA',
      href: routes.pma
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))