import BKMTakeCareScreen from '@app/presentation/screens/app/take-care/bkm-takecare'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(BKMTakeCareScreen))({
  breadcrumbs: [
    {
      key: 'take-care',
      name: 'Rawat',
      href: routes.takeCare
    },
    {
      key: 'bkmRawat',
      name: 'Pilih BKM Rawat',
      href: routes.bkmRawat
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))