import FertilizationScreen from '@app/presentation/screens/app/take-care/fertilization'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(FertilizationScreen))({
  breadcrumbs: [
    {
      key: 'take-care',
      name: 'Rawat',
      href: routes.takeCare
    },
    {
      key: 'fertilization',
      name: 'Realisasi Pemupukan',
      href: routes.fertilization
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))