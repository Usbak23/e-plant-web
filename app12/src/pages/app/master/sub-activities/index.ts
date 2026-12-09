import SubActivitiesScreen from '@app/presentation/screens/app/master/sub-activities'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@app/presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(SubActivitiesScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'sub aktivitas',
      name: 'Sub Aktivitas',
      href: routes.subActivities
    }
  ]
})
export default withSession(withSidebar(ComponentWithAppbar))
