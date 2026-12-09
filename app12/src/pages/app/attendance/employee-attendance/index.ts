import AbsentScreen from '@app/presentation/screens/app/attendance/employee-attendance'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(AbsentScreen))({
  breadcrumbs: [
    {
      key: 'attendance',
      name: 'Panen',
      href: routes.attendance
    },
    {
      key: 'employee-attendance',
      name: 'Pilih Absensi',
      href: routes.employeeAttendance
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))