import BKMScreen from '@app/presentation/screens/app/harvest/bkm'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(BKMScreen))({
  breadcrumbs: [
    {
      key: 'harvest',
      name: 'Panen',
      href: routes.harvest
    },
    {
      key: 'bkm',
      name: 'Pilih BKM',
      href: routes.bkm
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))