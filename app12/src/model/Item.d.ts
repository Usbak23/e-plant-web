import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {User} from '@app/model/User'
import {OrganizationType} from '@app/model//Organization'
import {MasterItemType} from './MasterItem'

export type TypeItem = 'Kendaraan' | 'Perlengkapan' | 'Peralatan'

export type categoryService = 'Workshop perusahaan' | 'Bengkel luar' | 'Pilih Kategori Service' | null

export type TypeItemExtendValue = null | undefined

export type TypeItemParams = TypeItem & TypeItemExtendValue

export type TypeOwnership = 'Sewa' | 'Milik sendiri'

export interface ItemType {
  id: string
  name?: string
  organizationId?: string
  typeItem?: TypeItem
  serialNumber?: string
  model?: string
  yearOfPurchase?: number
  vehicleOwnership?: TypeOwnership
  capacity?: number
  weight?: number
  bbmBase?: number
  personResponsible?: User
  organization?: OrganizationType
  itemMaster?: MasterItemType
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type ItemFormData = {
  capacity?: number | undefined
  itemMasterId: string
  model: string
  name: string
  vehicleOwnership?: string
  organizationId: string
  personResponsibleId: string
  serialNumber: string
  typeItem: string
  weight?: number | undefined
  bbmBase?: number | undefined
  yearOfPurchase: number | undefined
}

export type ItemPaging = Paging<ItemType>

export type ItemListParams = {
  name?: ItemType['name']
  categoryId?: string
  masterId?: string
  organizationId?: string
}

export type ItemTakeCareTypeParams = {
  orgId?: OrganizationType['id']
  categoryType?: string
}

export type ItemTypeParams = {
  organization?: OrganizationType['id']
}

export type ItemPagingParams = PagingParams & {
  name?: ItemType['name']
  organization?: OrganizationType['name']
  serialNumber?: string
  categoryItemName?: string
  sort?: `name:${'asc' | 'desc'}` | `items_createdAt:${'asc' | 'desc'}` | `items_updatedAt:${'asc' | 'desc'}` | `items_name:${'asc' | 'desc'}`
  itemMaster?: MasterItemType['id']
  typeItem?: string | null | undefined
}

export type ItemExportParams = {
  name?: string
} & ArgsOptions