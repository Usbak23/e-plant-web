import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {User, UserDetail} from '@app/model/User'
import {DivisionType} from '@app/model/Division'
import {BlockType} from '@app/model/Block'
import {SupervisionType, TypeWorkstatus} from './Master'


export type workday = "Hari Biasa" | 'Hari Minggu/Libur'

export type typeEmployee = "Karyawan Harian" | "Karyawan Borongan"


export interface BkmType {
  plantingYear?: any
  id: string
  role?: any
  absent?: Boolean
  date?: Date
  status?: string
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  workStatus?: TypeWorkstatus
  user?: UserDetail
  foreman?: UserDetail
  foremanBkm?: UserDetail
  supervision?: SupervisionType
  division?: DivisionType
  block?: BlockType
  workResultHa?: number
  workResultKg?: number
  workday?: string
  workDay?: string
  typeEmployee?: string
  hkAmount?: number
  categoryChapel?: string
  subActivity?: SubActivityType
  bkmEmployees?: BkmEmployeesType[]
  blockEmployees?: BlockEmployeeType[]
  bkmEmployee?: BkmEmployeeType[]
}

export interface EmployeeBKM {
  id?: string
  divisionId?: string
  userId?: string
  date?: string
  role?: string
  workStatusId?: string
  workStatus?: string
  supervisionId?: string
  blockId?: string
  plantingYear?: string
  blockArea?: string
  workResultHa?: number
  workResultKg?: number
  typeEmployee?: string
  workday?: string
  hkAmount?: number
  categoryChapel?: string
}

export interface payloadBkmEmployee {
  userId?: string
  supervisionId?: string
  workStatusId?: string
  blockId?: string
  workResultHa?: number
  workResultKg?: number
  hkAmount?: number
}

export interface IdNameType {
  id?: string
  name?: string
}



export interface BkmEmployeesType {
  id?: string
  workResultHa?: number
  workResultKg?: number
  hkAmount?: number
  categoryChapel?: string
  user?: User
  supervision?: IdNameType
  workStatus?: IdNameType
  block?: BlockType
}

export interface BlockEmployeeType {
  id?: string
  blockId?: string
  plantingYear?: string
  blockArea?: string
  workResultHa?: number
  workResultKg?: number
  hkAmount?: number
}

export type BkmFormData = {
  divisionId?: string
  foremanId?: string
  workday?: string
  date?: any
  typeEmployee?: string
  subActivityId?: string
  bkmEmployee?: any[]
}

export interface FormBkmEditData {
  divisionId?: string
  date?: string
  userId?: string
  supervisionId?: string
  workStatusId?: string
  blockId?: string,
  workResultHa?: number,
  hkAmount?: number
}

export type BkmFormWorkForce = {
  divisionId?: DivisionType['id']
  organizationId?: string
  foremanId?: string
  block?: BlockType
  subActivityId?: string
  userId?: string
  user?: User
  date?: string
  role?: string
  workStatus?: string
  workday?: string
  workResultHa?: number
  hkAmount?: number
  categoryChapel?: string
  supervisionId?: string
  typeEmployee?: string
  bkmEmployee?: BkmEmployeeType[]
  blockEmployees?: BlockEmployeeType[]
}

export interface BkmEmployeeType {
  typeEmployee?: string | undefined
  categoryChapel?: string | undefined
  userId?: string
  supervisionId?: string
  workStatusId?: string
  workday?: string
  blockId?: string
  workResultHa?: number
  workResultKg?: number
  hkAmount?: number
  categoryChapel?: string
  blockArea?: number
  plantingYear?: string

}

export type BkmPaging = Pagin<BkmType>

export type BkmListParams = {
  foremanId?: string
  foremanName?: string
  organizationId?: string
  divisionId?: string
  date?: string
}

export type BkmPagingParams = PagingParams & BkmListParams & {
  sort?: `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `foreman:${'asc' | 'desc'}` | `user_nip:${'asc' | 'desc'}` | `bkmEmployees_createdAt:${'asc' | 'desc'}` | `bkmEmployees_updatedAt:${'asc' | 'desc'}` | `user_nip:${'asc' | 'desc'}`
  block?: BlockType['code']
  name?: string
  nip?: string
  subActivityId?: string
  workStatus?: string
}

export type BkmExportParams = {
  organizationId?: string
  divisionId?: string
  date?: string
  foremanId?: string
  subActivityId?: string
} & ArgsOptions