import EmployeesScreen from '@app/presentation/screens/app/master/employees'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import withAppbar from '@presentation/utils/with-appbar'
import routes from '@presentation/Routes'

const ComponentWithAppbar = withAppbar(withPageState(EmployeesScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'employees',
      name: 'Karyawan',
      href: routes.employees
    },
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))