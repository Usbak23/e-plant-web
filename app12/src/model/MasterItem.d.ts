import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {User} from '@app/model/User'
import {ItemDetailType} from '@app/model/Item'
import {CategoryItemType} from './CategoryItem'

export interface MasterItemType {
  id: string
  name?: string
  description?: string
  totalItems?: number
  items?: ItemDetailType[]
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  categoryItem?: CategoryItemType
}

export type MasterItemFormData = {
  categoryItemId: string
  name: string
  description: string
}

export type MasterItemPaging = Paging<MasterItemType>

export type MasterItemListParams = {
  // name?: Pick<MasterItemType, 'name'>['name']
  categoryItem?: string
  name?: MasterItemType['name']
  categoryId?: string
}

export type MasterItemList = {
  id: string
  name?: string
  description?: string
  totalItems?: number
  createdAt?: Date
  updatedAt?: Date
  deletedAt?: Date
}

export type MasterItemPagingParams = PagingParams & MasterItemListParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
  name?: MasterItemType['name']
  categoryItem?: CategoryItemType['name']
  categoryItemName?: CategoryItemType['name']
}

export type MasterItemExportParams = {
  name?: MasterItemType['name']
} & ArgsOptions