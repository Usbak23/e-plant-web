import TakeCareScreen from '@app/presentation/screens/app/take-care'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@app/presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'

export default withSession(withSidebar(withPageState(TakeCareScreen)))

