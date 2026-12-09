import events from '@domain/redux/events'
import ForgotPasswordScreen from '@presentation/screens/forgot-password'
import render, {queries, screen} from '@app/mocks/utils/render'
import React from 'react'
import {MyStore} from '@domain/redux/store'
import {useRouter} from 'next/router'

const store = MyStore.getStore()
const dispatch = store.dispatch
const state = store.getState()

const Page = () => {
  const router = useRouter()
  return (<ForgotPasswordScreen db={state} dispatch={events} router={router}/>)
}

test('render without error', async () => {
  render(<Page />)
  const elm = screen.getByRole('heading', {level: 2})
  expect(elm).toHaveTextContent('Lupa Kata Sandi')
})