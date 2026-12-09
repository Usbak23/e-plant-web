import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { DivisionType } from '@app/model/Division'
import { User, UserDetail } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { RoleType } from './Role'
import { BlockType } from './Block'
import { OrganizationType } from './Organization'

export interface PmaFormData {
  date?: Date | undefined | null
  datePma?: string
  organizationId?: string
  divisionId?: string
  userId?: string
  foremanId?: string
  employee?: EmployeePma[]
}

export interface PmaFormEditData {
  userId?: string
  blockId?: string
  plantingYear?: string
  ancak?: number
  notHarvestFruit?: number
  sunFruit?: number
  checkedTree?: number
  remainingFruitTree?: number
  brondolanEachTree?: number
  looseOnPlateAndPikul?: number
  looseOnTph?: number
  brokenMidrib?: number
  onPlateMidrib?: number
}

export interface EmployeeBeforeTransformType {
  userId?: string
  userName?: string
  blockList?: EmployeePma[]
}

export interface EmployeePma {
  userId?: string
  userName?: string
  blockId?: string
  plantingYear?: string
  code?: string
  ancak?: number
  checkedTree?: number
  remainingFruitTree?: number
  brondolanEachTree?: number
  notHarvestFruit?: number
  sunFruit?: number
  looseOnPlateAndPikul?: number
  looseOnTph?: number
  brokenMidrib?: number
  onPlateMidrib?: number
}

export interface PmaType {
  id?: string
  datePma?: string
  createdAt?: Date
  createdBy?: User
  updatedBy?: User
  updatePmadAt?: Date
  datePma?: string
  division?: DivisionType
  foremanPma?: UserDetail
  pmaEmployees?: employeesPmaTYpe[]
}

export interface PmaDetailType {
  id?: string
  ancak?: number
  notHarvestFruit?: number
  sunFruit?: number
  looseOnPlateAndPikul?: number
  looseOnTph?: number
  brokenMidrib?: number
  onPlateMidrib?: number
  user?: User
  role?: StandardType
  block?: BlockType
  pma?: {
    id?: string
    datePma?: string
    datePma?: string
    createdAt?: Date
    createdBy?: string
    updatedAt?: Date
    deletedAt?: null
    division?: DivisionType
  }
  foremanPma?: UserDetail
}

export type employeesPmaType = {
  id?: string
  tempId?: string
  user?: User
  role?: RoleType
  block?: BlockType
  ancak?: number
  notHarvestFruit?: number
  sunFruit?: number
  looseOnPlateAndPikul?: number
  looseOnTph?: number
  brokenMidrib?: number
  onPlateMidrib?: number
}

export type PmaPaging = Paging<PmaType>


export type PmaListParams = {
  foremanId?: string
  foremanName?: string
  organizationId?: OrganizationType['id']
  divisionId?: DivisionType['id']
  date?: string
}


export type PmaPagingParams = PagingParams & PmaListParams & {
  block?: BlockType['code']
  name?: string
  divisionId?: string
  organizationId?: string
  nip?: string
  sort?: `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `foreman:${'asc' | 'desc'}` | `user_nip:${'asc' | 'desc'}` | `pmaEmployees_createdAt:${'asc' | 'desc'}` | `pmaEmployees_updatedAt:${'asc' | 'desc'}`
}

export type PmaExportParams = {
  foremanId?: string
  divisionId?: DivisionType['id']
  date?: string
} & ArgsOptions
