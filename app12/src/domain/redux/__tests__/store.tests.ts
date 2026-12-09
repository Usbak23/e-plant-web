import {MyStore} from '@domain/redux/store'
import {AnyAction} from '@reduxjs/toolkit'

const store = MyStore.getStore()
const reducer = MyStore.reducer
test('return initial state', () => {
  MyStore.resetState()
  expect(reducer(undefined, {} as AnyAction)).toEqual(MyStore.initialState)
})