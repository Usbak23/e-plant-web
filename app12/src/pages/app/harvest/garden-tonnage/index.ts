import GardenTonnageScreen from '@app/presentation/screens/app/harvest/garden-tonnage'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(GardenTonnageScreen))({
  breadcrumbs: [
    {
      key: 'harvest',
      name: 'Panen',
      href: routes.harvest
    },
    {
      key: 'kebun',
      name: 'Tonase Kebun',
      href: routes.gardenTonnage
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))