import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { User } from '@app/model/User'
import { Division } from '@domain/services/e-plantation/Division'
import { SubActivityType } from './SubActivity'
import { BlockType } from './Block'
import { DivisionType } from './Division'
import { OrganizationType } from './Organization'



export interface RkhType {
  harvest?: {
    takeCareAchievement?: number
    target?: number
    achieved?: number
  }
  takeCare?: {
    takeCareAchievement?: number
    target?: number
    achieved?: number
  }
  rkh: {
    id: string
    temp?: string
    numberRkh?: string
    dateRkh?: string
    plan?: string
    createdAt?: Date
    createdBy?: User
    updatedAt?: Date
    updatedBy?: User
    division?: DivisionType
    totalHkPlan?: number
    totalPlanHK?: number
    totalActualHK?: number
    totalHkRealization?: number
    costPlan?: number
    costRealization?: number
    isDeleted?: boolean
  }
}

export interface RkhListNormSubActivity {
  id?: string
  category?: string
  qty?: number
  price?: number
  rotation?: number
  maintenanceCost?: number
  subActivity?: {
    id?: string
    accountNumber?: string
    name?: string
    description?: string
    category?: string
    createdAt?: Date
    createdBy?: User
    updatedAt?: Date
    updatedBy?: User
  },
  rawMaterial?: null
  itemMaster?: null
  norm?: {
    id?: string
    year?: number
    assumtionPrice?: number
    hkPerHaHarvest?: number
    harvestCost?: number
    createdAt?: Date
    createdBy?: User
    updatedAt?: Date
    updatedBy?: User
    deletedAt?: null
    organization?: {
      id?: string
      name?: string
      address?: string
      phone?: string
      createdBy?: User
      updatedAt?: Date
      updatedBy?: User
      deletedAt?: null
    }
  }
  realizationToThisDay?: number
}

export interface RkhListType {
  id: string
  temp?: string
  numberRkh?: string
  dateRkh?: Date
  plan?: string
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  division?: DivisionType
  totalHkPlan?: number
  totalHkRealization?: number
  costPlan?: number
  costRealization?: number
  isDeleted?: boolean
}

export interface RkhBlockList {
  subActivity: SubActivityType
  id?: BlockType['id']
  code?: BlockType['code']
  blockArea?: BlockType['blockArea']
  realizationToThisDay?: number
  division?: DivisionType
}

export interface HarvestType {
  harvestAchievement?: number
  target?: number
  achieved?: number
}

export interface TakeCareType {
  takeCareAchievement?: number
  target?: number
  achieved?: number
}

export type RkhFormData = {
  tempId?: string
  divisionId?: string
  organization: string
  dateRkh?: any | null
  year?: string
  month?: string
}

export type RkhNormSubActivity = {
  organizationId?: string
  year?: number
}

export type RkhPaging = Paging<RkhType>

export type RkhPagingParams = PagingParams & RkhPagingParams & {
  numberRkh?: RkhType['numberRkh']
  division?: DivisionType['id']
  month?: number
  year?: number
  sort?: `numberRkh:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type RkhBlockListParams = {
  rkhId: RkhType['id']
  blockId?: BlockType['id']
  subActivityId: SubActivityType['id']
}

export type RkhExportParams = {
  division?: string
  year?: string
  month?: string
} & ArgsOptions


export type RkhExportDetailParams = {
  id?: string
} 