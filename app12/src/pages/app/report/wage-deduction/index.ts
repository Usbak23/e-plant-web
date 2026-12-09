import WageDeductionScreen from '@app/presentation/screens/app/report/wage-deduction'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(WageDeductionScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'wage-deduction',
      name: 'Potongan Karyawan',
      href: routes.wageDeduction
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))