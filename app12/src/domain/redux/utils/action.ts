import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import { AnyAction, createAsyncThunk, Draft } from '@reduxjs/toolkit'
import { AxiosError } from 'axios'

export type ActionThunkArgs<ActionArgs = any, SuccessResponse = any, ErrorDetail = any> = {
  requestFn: (args: ActionArgs & ArgsOptions) => StandardSuccessOrError<SuccessResponse, ErrorDetail>
}
export function actionThunk<R, A = any>(constant: string, args: ActionThunkArgs<A>) {
  return createAsyncThunk<R | any, A & ArgsOptions>(
    constant,
    async (args2, thunkAPI) => {
      try {
        return await args.requestFn(args2)
      } catch (e) {
        const error = e as AxiosError
        throw JSON.stringify(error.response?.data)
      }
    }
  )
}

export function createResetState<MyState = any, MyAction = AnyAction>(path: string) {
  return <MyState, MyAction>(state: Draft<MyState>, action: MyAction) => {
    // @ts-ignore
    state[path]?.data = null
    // @ts-ignore
    state[path]?.loading = false
    // @ts-ignore
    state[path]?.error = null
  }
}

export const X_HEADER_ERROR_OPTIONS = { options: { headers: { 'x-mock-error': true } } }