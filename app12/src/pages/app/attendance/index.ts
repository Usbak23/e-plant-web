import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import AttendanceScreen from '@app/presentation/screens/app/attendance'

export default withSession(withSidebar(withPageState(AttendanceScreen)))