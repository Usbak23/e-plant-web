import TPHTable from '@app/presentation/screens/app/master/tph'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@app/presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(TPHTable))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'tph',
      name: 'TPH',
      href: routes.tph
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))