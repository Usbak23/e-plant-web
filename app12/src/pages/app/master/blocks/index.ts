import BlocksScreen from '@app/presentation/screens/app/master/blocks'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(BlocksScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'blocks',
      name: 'Blok',
      href: routes.blocks
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))