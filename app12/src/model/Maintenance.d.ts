import {Paging, PagingParams} from "./Base"
import {ArgsOptions} from "./ComponentProps"
import {ItemType} from "./Item"
import {RawMaterialType} from "./RawMaterial"
import {SubActivityType} from "./SubActivity"
import {UserDetail} from "./User"

export interface ItemMaintenanceType {
  id: string
  categoryService?: any
  costService?: number
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  item?: ItemType
  division?: any
  subActivity?: SubActivityType
  user?: UserDetail
  date?: any
  material?: RawMaterialType
  RawMaterialType
  time?: string
  description?: string
  materials?: RawMaterialType[]
  employee?: UserDetail['name']
}

export type MaterialTypePayload = {
  materialId?: string
  qty?: RawMaterialType['qty']
  uomId?: string
  price?: number
  totalPrice?: number
}

export type ItemMaintenanceFormData = {
  itemId: string
  organizationId?: string
  divisionId?: string
  categoryService?: string | null
  costService?: number
  categoryItemId?: string
  itemMasterId?: string
  itemName?: string
  subActivityId: string
  subActivityName?: SubActivityType['name']
  subActivityCode?: SubActivityType['name']
  date: Date | string
  categoryService?: string
  costService?: number
  time: string | undefined
  description: string
  materials: MaterialTypePayload[]
  employee?: UserDetail['name']

}

export type ItemMaintenancePaging = Paging<ItemMaintenanceType>

export type ItemMaintenancePagingParams = PagingParams & ItemMaintenanceParams & {
  year?: string
  month?: string
  itemId?: ItemType['id']
  // organizationName?: string
  // divisionName?: string
  // organizations?: any
  // divisions?: any
  // categoryItems?: any
  // masterItems?: any
  // items?: any
  // sort?: `user_name:${'asc' | 'desc'}` | `itemMaintenances_createdAt:${'asc' | 'desc'}` | `itemMaintenances_updatedAt:${'asc' | 'desc'}`
  // subActivityAccountNumber?: SubActivityType['accountNumber']
  // subActivityName?: SubActivityType['name']
  // itemId?: ItemType['id']
}

export type ItemMaintenanceParams = {
  organizationName?: string
  divisionName?: string
  organizations?: any
  divisions?: any
  categoryItems?: any
  masterItems?: any
  items?: any
  subActivityAccountNumber?: SubActivityType['accountNumber']
  subActivityName?: SubActivityType['name']
  sort?: `user_name:${'asc' | 'desc'}` | `itemMaintenances_createdAt:${'asc' | 'desc'}` | `itemMaintenances_updatedAt:${'asc' | 'desc'}`

} & ArgsOptions