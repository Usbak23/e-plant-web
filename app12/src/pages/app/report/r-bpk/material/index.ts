import BPKMaterialScreen from '@app/presentation/screens/app/report/r-bpk/material'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'
import withSession from '@app/presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BPKMaterialScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'bpk',
      name: 'Buku Prestasi Kerja',
      href: routes.rBpk
    },
    {
      key: 'bpk-material',
      name: 'Material',
      href: routes.rBpk
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))