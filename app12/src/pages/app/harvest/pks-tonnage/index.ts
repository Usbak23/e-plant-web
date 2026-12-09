import GardenPKSScreen from '@app/presentation/screens/app/harvest/pks-tonnage'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(GardenPKSScreen))({
  breadcrumbs: [
    {
      key: 'harvest',
      name: 'Panen',
      href: routes.harvest
    },
    {
      key: 'pks',
      name: 'Tonase PKS',
      href: routes.PKSTonnage
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))