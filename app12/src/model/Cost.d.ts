import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'

export interface CostType {
  id: string
  name?: string
  costNumber?: string
  description?: string
  cost?: number
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type CostFormData = {
  name?: string
  costNumber?: string
  description?: string
  cost?: number
}

export type CostPaging = Paging<CostType>

export type CostListParams = {
  name?: Pick<CostType, 'name'>['name']
}

export type CostPagingParams = PagingParams & CostPagingParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}`
  name?: CostType['name']
}

export type CostExportParams = {
  name?: CostType['name']
} & ArgsOptions