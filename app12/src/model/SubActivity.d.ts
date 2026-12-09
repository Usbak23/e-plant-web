import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'

export type SubActivityCategory = 'Rawat' | 'Panen' | 'Transportasi'

export type FilterSubActivityType = { 
  category?: any
  subCategory?: any
}

export interface SubActivityType {
  id: string
  name?: string
  accountNumber?: string
  description?: string
  category?: SubActivityCategory
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type SubActivityFormData = {
  accountNumber: string
  name: string
  description: string
  category?: SubActivityCategory
}

export type SubActivityPaging = Paging<SubActivityType>

export type SubActivityListParams = {
  name?: Pick<SubActivityType, 'name'>['name']
}

export type SubActivityPagingParams = PagingParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
  name?: SubActivityType['name']
  category?: string
  subCategory?: string
}

export type SubActivityExportParams = {
  name?: SubActivityType['name']
} & ArgsOptions