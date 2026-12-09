import BudgetingRealizationScreen from '@app/presentation/screens/app/report/r-budgeting-realization'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BudgetingRealizationScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-budgeting-plan',
      name: 'Realisasi Budget',
      href: routes.rBudgetingRealization
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))