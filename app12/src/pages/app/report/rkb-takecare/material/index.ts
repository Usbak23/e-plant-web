import RKBTakecareMaterialScreen from '@app/presentation/screens/app/report/rkb-takecare/material'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(RKBTakecareMaterialScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'rkb-takecare',
      name: 'RKB Rawat',
      href: routes.rkbTakecareReport
    },
    {
      key: 'rkb-takecare-material',
      name: 'Material RKB rawat',
      href: routes.rkbTakecareReport
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))