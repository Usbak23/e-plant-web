import OfficialReportScreen from '@app/presentation/screens/app/news/official-report'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(OfficialReportScreen))({
  breadcrumbs: [
    {
      key: 'request',
      name: 'Berita Acara',
      href: routes.news
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))