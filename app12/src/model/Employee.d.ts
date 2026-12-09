import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {DivisionType} from '@app/model/Division'
import {User} from '@app/model/User'
import {ArgsOptions} from '@app/model/ComponentProps'
import {OrganizationType} from '@app/model/Organization'
import {RoleType} from '@app/model/Role'
import {type} from 'os'

export interface FilterEmployeeType {
  organizations?: any
  divisions?: any
  userIds?: any
}

export interface EmployeeDivision {
  id: string
  division?: DivisionType
}

export interface ConstEmployeeType {
  id: string
  wages?: number
  qtyMin?: number
  ripeFruitNotHarvested?: number
  sunFruit?: number
  looseOnThePlate?: number
  looseOnTph?: number
  brokenMidrib?: number
  midribOnThePlate?: number
  rawFruit?: number
  rottenFruit?: number
  overripeFruit?: number
  longHandle?: number
  looseFruitNotQuoted?: number
}

// export interface CostEmployeeList {
//   totalEmployee?: number,
//   totalCost?: number,
//   averageCost?: number,
//   employee?: EmployeeListCostType[]
// }

export interface EmployeeListCost {
  employee: []
}

// export type EmployeListCostInner = & EmployeeType & {

//   typeEmployee?: {
//     id: EmployeeType['id']
//     name?: EmployeeType['name']
//   },
//   role: {
//     id: RoleType['id'],
//     name: RoleType['name'],
//     roleCategory: RoleType['roleCategory'],
//     createdAt: Date,
//     updatedAt: Date,
//   },
//   userDivisions?: DivisionType[],
//   costEmployee?: ConstEmployeeType, 
// }

export type Employees = & EmployeeType & {
  typeEmployee?: {
    id: EmployeeType['id']
    name?: EmployeeType['name']
  },
  role: {
    id: RoleType['id'],
    name: RoleType['name'],
    roleCategory: RoleType['roleCategory'],
    createdAt: Date,
    updatedAt: Date,
  },
  userDivisions?: DivisionType[],
  costEmployee?: ConstEmployeeType,
}

export interface EmployeeListCostType {
  averageCost?: number
  totalCost?: number
  totalEmployee?: number
  employee?: Employees[]
}

export interface UserDivision {
  id: EmployeeType['id'],
  division?: DivisionType,
}

export interface EmployeeType {
  id: string
  nip?: string
  email?: string
  password?: string
  position?: string
  imageProfile?: string
  passwordGenerate?: string
  name?: string
  division?: any
  address?: string
  approvals?: Approvals[]
  phoneNumber?: string
  gender?: 'L' | 'P'
  approver?: string
  token?: string
  tokenExpired?: string
  isApproved?: boolean
  isActive?: boolean
  registerDate?: Date
  isEmailConfirm?: boolean
  organization?: string
  typeEmployee?: StandardType & {category: string}
  role?: RoleType
  userDivisions?: UserDivision[]
  costEmployee?: ConstEmployeeType
}

export interface RoleType {
  id?: string
  name?: string
  roleCategory?: string
}

export type Approvals = {
  id?: string
  nip?: string
  email?: string
  password?: string
  name?: string
  address?: string
  phoneNumber?: string
  gender?: string
  organization?: OrganizationType
  approver?: string
  token?: string
  tokenExpired?: Date
  isApproved?: boolean
  isActive?: boolean
  registerDate?: Date
  isEmailConfirm?: boolean
  role?: RoleType
}

export type EmployeeFormData = {
  nip: string
  name: string
  address: string
  phoneNumber: string
  gender: EmployeeType['gender']
  email?: string
  roleId?: string
  typeEmployeeId?: string
  approvers: string[]

  organizations: string[]
  userDivisions: string[]
  costEmployees: {
    wages?: number
    qtyMin?: number
    ripeFruitNotHarvested?: number
    sunFruit?: number
    looseOnThePlate?: number
    looseOnTph?: number
    brokenMidrib?: number
    midribOnThePlate?: number
    rawFruit?: number
    rottenFruit?: number
    overripeFruit?: number
    longHandle?: number
    looseFruitNotQuoted?: number
  }
}

export type EmployeePaging = Paging<EmployeeTypeType>

// Jangan dihapus dulu karena code ini 
// masih di coba

// export type EmployeeListParams = {
//   role?: RoleType['id']
//   typeEmployee?: EmployeeType['id']
//   organization?: OrganizationType['id']
//   name?: EmployeeType['name']
// }

export type EmployeeListCostParams = {
  role?: RoleType['id']
  typeEmployee?: EmployeeType['id']
  organization?: OrganizationType['id']
}

export type EmployeeListParams = & EmployeeListCostParams & {
  name?: EmployeeType['name'],
  division?: string
  typeCategory?: string
}

export type EmployeePagingParams = PagingParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
  name?: EmployeeType['name']
  nip?: EmployeeType['nip']
  typeEmployee?: EmployeeType['id']
  phoneNumber?: EmployeeType['phoneNumber']
  roleName?: RoleType['id']
  organizations?: any
  divisions?: any
  userIds?: any
}

export type EmployeeExportParams = {
  name?: string
  organizations?: string
  divisions?: string
  userIds?: string
} & ArgsOptions
