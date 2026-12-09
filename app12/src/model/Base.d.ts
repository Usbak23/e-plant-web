import {ArgsOptions} from '@app/model/ComponentProps'
import {jsx} from '@emotion/react'
import JSX = jsx.JSX

export interface Paging<T> {
  takeCare?: any
  harvest?: any
  docs: T[]
  totalDocs: number
  page: number
  totalPages: number
  limit: number
  prevPage: number
  nextPage: number
  hasPrevPage: boolean
  hasNextPage: boolean
  pagingCounter: number
}

export interface StandardType {
  id: string
  name?: string
}

export type PagingParams = {
  page: number
  limit: number
}

export type CreateFormType<F> = F & ArgsOptions
export type DeleteFormType = {id: string} & ArgsOptions
export type UpdateFormType<F> = F & {id: string} & ArgsOptions
export type DetailFormType = {id: string} & ArgsOptions
export type DetailUserFormType = {userId: string} & ArgsOptions
export type DetailRKhFormType = {rkhId: string} & ArgsOptions
export type StandardParam = {name?: string, search?: string}

export interface OptionProps<ID = string | number, VALUE = string | number, DISPLAY_VALUE = string | undefined | JSX.Element> {
  id: ID
  value: VALUE
  displayValue: DISPLAY_VALUE
}

export interface OptionsAutoCompleteProps<ID = string | number, VALUE = string | number, LABEL = string | undefined | JSX.Element> {
  id: ID
  value: VALUE
  label: LABEL
}

export interface AutoCompleteOptionProps<ID = string | number, VALUE = string | number, ORGID = OrganizationType['id'], DISPLAY_VALUE = string | JSX.Element> {
  id: ID
  value: VALUE
  orgId?: ORGID
  label: DISPLAY_VALUE
}

export interface OptionApproverProps<ID = string | number, VALUE = string | number, ROLEID = string | number, DISPLAY_VALUE = string | JSX.Element> {
  id: ID
  value: VALUE
  roleId?: ROLEID
  displayValue: DISPLAY_VALUE
}

type UnboxPromise<T extends Promise<any>> = T extends Promise<infer U> ? U : never;