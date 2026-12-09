import {AxiosResponse} from 'axios'

export interface ReduxResponseState<D = any, E = any> {
  loading: boolean
  data: D
  error: E
}

export interface RESTAPIResponse<D = any, E = any> {
  status: any
  code?: any // When Error
  message?: any // When Error
  severity?: any // When Error
  response: D,
  error?: E | null,
}

export interface HTTPErrorType<T = any> {
  severity?: 'low' | 'warning' | 'high' | 'wtf'
  message: string
  code?: any
  status?: any
  errorDetail?: T
}

export type ErrorType<T = any> = HTTPErrorType<T> | Error | null | any
export type StandardSuccessOrError<SuccessResponse = any, ErrorDetail = any> = Promise<AxiosResponse<RESTAPIResponse<SuccessResponse, HTTPErrorType<ErrorDetail>>>>