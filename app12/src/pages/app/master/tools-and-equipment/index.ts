import ToolsAndEquipmentScreen from '@presentation/screens/app/master/tools-and-equipment'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@app/presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(ToolsAndEquipmentScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'alat dan perlengkapan',
      name: 'Alat dan Perlengkapan',
      href: routes.toolsAndEquipment
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))