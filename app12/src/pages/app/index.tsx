import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@presentation/utils/with-sidebar'
import AppScreen from '@presentation/screens/app'
import { NextComponentType } from 'next'

const AppScreenComponent = withSidebar(withPageState(AppScreen))

const AppPage: NextComponentType = props => {
  return (
    <AppScreenComponent {...props} />
  )
}

export default AppPage