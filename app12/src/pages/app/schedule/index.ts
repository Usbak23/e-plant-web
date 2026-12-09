import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import scheduleScreen from '@app/presentation/screens/app/schedule'

export default withSession(withSidebar(withPageState(scheduleScreen)))