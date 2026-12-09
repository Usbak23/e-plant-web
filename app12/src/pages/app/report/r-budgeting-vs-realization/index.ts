import rBudgetingVsRealization from '@app/presentation/screens/app/report/r-budgeting-vs-realization'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(rBudgetingVsRealization))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-budgeting-vs-realization',
      name: 'Realisasi Budget Vs Realisasi',
      href: routes.rBudgetingVsRealization
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))