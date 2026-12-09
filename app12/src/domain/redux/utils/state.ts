import type { HTTPErrorType, ReduxResponseState, RESTAPIResponse } from '@app/model/ResponseType'
import { AnyAction, current, Draft } from '@reduxjs/toolkit'

export const makeResponse = <D = any, E = HTTPErrorType>(res?: RESTAPIResponse): ReduxResponseState<D, E | null> => {
  const _res = res as unknown
  return {
    error: res ? {
      ..._res as E
    } : null,
    data: res?.response || null,
    loading: false,
  }
}

const mapToList = (paths: string[]) => paths.reduce((prev, current) => prev + `[${current}]`, '')

export function createPending<MyState = any, MyAction = AnyAction>(path: string, additionalPath?: string[]) {
  return <MyState, MyAction>(state: Draft<MyState>, action: MyAction) => {
    // @ts-ignore

    // @ts-ignore
    // const updatedState = _.updateWith(currentState, mergedPath + ['loading'], _.constant(true), Object)
    // @ts-ignore
    state[path].loading = true
  }
}

export function createFulfilled<MyState = any, MyAction = AnyAction>(path: string) {
  return <MyState, MyAction>(state: Draft<MyState>, action: MyAction) => {
    // @ts-ignore
    // @ts-ignore
    state[path].data = action.payload?.data?.response || 'ok'
    // @ts-ignore
    state[path].loading = false
    // @ts-ignore
    state[path].error = null
  }
}

export function createRejected<ErrorType = HTTPErrorType, MyState = any, MyAction = AnyAction>(path: string) {
  return <MyState, MyAction>(state: Draft<MyState>, action: MyAction) => {
    try {
      // @ts-ignore
      if (action.error?.message) {
        // @ts-ignore
        state[path].error = JSON.parse(action.error?.message) as ErrorType
      }
    } catch (e) {
    }
    // @ts-ignore
    state[path].loading = false
  }
}