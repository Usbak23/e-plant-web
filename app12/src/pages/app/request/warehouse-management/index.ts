import WarehouseManagement from '@app/presentation/screens/app/request/warehouse-management'
import withPageState from '@app/presentation/utils/with-page-state'
import routes from '@presentation/Routes'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import withAppbar from '@app/presentation/utils/with-appbar'


const ComponentWithAppbar = withAppbar(withPageState(WarehouseManagement))({
  breadcrumbs: [
    {
      key: 'request',
      name: 'Permintaan',
      href: routes.request
    },
    {
      key: 'management-warehouse',
      name: 'Pilih Manajemen Gudang',
      href: routes.warehouseManagement
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))