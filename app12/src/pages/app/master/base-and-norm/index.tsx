import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import BaseAndNormScreen from '@app/presentation/screens/app/master/base-and-norm'

const ComponentWithAppbar = withAppbar(withPageState(BaseAndNormScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Master Data',
      href: routes.master
    },
    {
      key: 'basis',
      name: 'Pilih Basis',
      href: routes.baseAndNorm
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))