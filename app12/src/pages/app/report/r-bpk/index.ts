import BPKScreen from '@app/presentation/screens/app/report/r-bpk'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BPKScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-bpk',
      name: 'Buku Prestasi Kerja',
      href: routes.rBpk
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))