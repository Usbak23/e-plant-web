import MyRequestScreen from '@app/presentation/screens/app/request/my-request'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(MyRequestScreen))({
  breadcrumbs: [
    {
      key: 'request',
      name: 'Gudang',
      href: routes.request
    },
    {
      key: 'myRequest',
      name: 'Pilih Permintaan Gudang',
      href: routes.myRequest
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))