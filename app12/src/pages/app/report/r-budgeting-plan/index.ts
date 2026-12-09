import BudgetingPlanScreen from '@app/presentation/screens/app/report/r-budgeting-plan'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'

const ComponentWithAppbar = withAppbar(withPageState(BudgetingPlanScreen))({
  breadcrumbs: [
    {
      key: 'report',
      name: 'Laporan',
      href: routes.report
    },
    {
      key: 'r-budgeting-plan',
      name: 'Budget',
      href: routes.rBudgetingPlan
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))