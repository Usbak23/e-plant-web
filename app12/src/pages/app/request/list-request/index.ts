import MyRequestScreen from '@app/presentation/screens/app/request/list-request'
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
      name: 'Daftar Permintaan Gudang',
      href: routes.requestList
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))