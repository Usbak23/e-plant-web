import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { MasterItemType } from '@app/model/MasterItem'

export type CategoryItemTakeCare = 'Kendaraan' | 'Peralatan' | 'Perlengkapan'

export interface CategoryItemType {
  id: string
  name?: string
  description?: string
  totalMasterItem?: number
  masterItems?: MasterItemType[]
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type CategoryItemFormData = {
  name: string
  description: string
}

export type CategoryItemPaging = Paging<CategoryItemType>

export type CategoryItemListParams = {
  name?: Pick<CategoryItemType, 'name'>['name']
}

export type CategoryItemPagingParams = PagingParams & CategoryItemPagingParams & {
  name?: CategoryItemType['name']
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type CategoryItemExportParams = {
  name?: string
} & ArgsOptions