import events from '@domain/redux/events'
import AppScreen from '@presentation/screens/app'
import render, {queries, screen} from '@app/mocks/utils/render'
import React from 'react'
import {MyStore} from '@domain/redux/store'
import {useRouter} from 'next/router'

const store = MyStore.getStore()
const dispatch = store.dispatch
const state = store.getState()

const Page = () => {
  const router = useRouter()
  return (<AppScreen db={store.getState()} dispatch={events}/>)
}

test('render without error', async () => {
  const {container} = render(<Page />)
  const elm = container.querySelector('[data-cy="app-1502250921"]')
  expect(elm).toBeInTheDocument()
})