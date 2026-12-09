import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import BPBKSScreen from '@app/presentation/screens/app/harvest/bpbks'

const ComponentWithAppbar = withAppbar(withPageState(BPBKSScreen))({
  breadcrumbs: [
    {
      key: 'harvest',
      name: 'Panen',
      href: routes.harvest
    },
    {
      key: 'bpbks',
      name: 'Pilih BPBKS',
      href: routes.bpbks
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))