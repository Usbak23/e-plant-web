import {ArgsOptions} from '@app/model/ComponentProps'
import {DivisionType} from './Division'

export interface DistrictType {
  id: string
  name?: string
}

export interface ProvinceType {
  id: string
  name?: string
  districts?: DistrictType[]
}

export interface TypeEmployee {
  id: string
  name?: string
  category?: string
}

export interface TypeWorkstatus {
  id: string
  name?: string
}

export interface SupervisionType {
  id: string
  name?: string
}

export interface GroupCostType {
  id: string
  group?: string
  start?: number
  end?: number
  symbol?: string
}

export interface AllLoadType {
  id: string
  name?: string
}

export interface UnitLoadType {
  id: string
  name?: string
}

export interface ForemanType {
  id?: string,
  nip?: string,
  email?: string,
  password?: string,
  passwordGenerate?: string,
  name?: string,
  address?: string,
  phoneNumber?: string,
  gender?: string,
  organization?: string,
  approver?: string,
  token?: string,
  tokenExpired?: string,
  isApproved?: Boolean,
  isActive?: Boolean,
  registerDate?: Date,
  isEmailConfirm?: Boolean,
  createdAt?: Date,
  updatedAt?: Date,
  deletedAt?: null
}

export type TypeEmployeeParams = {
  name?: string
} & ArgsOptions

export type AllLoadParams = {
  name?: string
} & ArgsOptions

export type UnitLoadParams = {
  name?: string
} & ArgsOptions


export type TypeEmployeeStatusParams = {
  name?: string
} & ArgsOptions

export type TypeFormanParams = {
  division?: string
}

export type ModuleAccessParam = {
  name?: string
} & ArgsOptions

export interface ModuleAccess {
  id: string
  name?: string
  createdAt?: Date
  updatedAt?: Date
  children?: ModuleAccess[]
}

export interface YearRange {
  start: number,
  end: number
}
