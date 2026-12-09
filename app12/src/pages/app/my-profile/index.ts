import routes from '@app/presentation/Routes'
import MyProfileScreen from '@app/presentation/screens/app/my-profile'
import withAppbar from '@app/presentation/utils/with-appbar'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'


const ComponentWithAppbar = withAppbar(withPageState(MyProfileScreen))({
  breadcrumbs: [
    {
      key: 'profile',
      name: 'Profile',
      href: routes.myProfile
    },
  ]
})
export default withSession(withSidebar(ComponentWithAppbar))