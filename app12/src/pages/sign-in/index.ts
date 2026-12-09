import SignInScreen from '@app/presentation/screens/sign-in'
import withPageState from '@app/presentation/utils/with-page-state'
import { NextComponentType } from 'next'

export default withPageState(SignInScreen) as NextComponentType

