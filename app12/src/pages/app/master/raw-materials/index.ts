import RawMaterialsScreen from '@app/presentation/screens/app/master/raw-materials'
import routes from '@presentation/Routes'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import withAppbar from '@presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(RawMaterialsScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'rawMaterial',
      name: 'Material',
      href: routes.rawMaterials
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))
