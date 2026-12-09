import DivisionsScreen from '@app/presentation/screens/app/master/divisions'
import withPageState from '@app/presentation/utils/with-page-state'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'

const ComponentWithAppbar = withAppbar(withPageState(DivisionsScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'divisions',
      name: 'Divisi',
      href: routes.divisions
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))