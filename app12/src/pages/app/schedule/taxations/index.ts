import TaxationsScreen from '@app/presentation/screens/app/schedule/taxations'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(TaxationsScreen))({
  breadcrumbs: [
    {
      key: 'schedule',
      name: 'Rencana',
      href: routes.schedule
    },
    {
      key: 'taxations',
      name: 'Pilih Taksasi',
      href: routes.taxations
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))