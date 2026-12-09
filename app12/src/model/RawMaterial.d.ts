import {User, UserDetail} from '@app/model/User'
import {OrganizationType} from '@app/model/Organization'
import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'

/**
 * RAW MATERIALS
 */

export type MaterialTypeList = 'Pupuk' | 'Non Pupuk' | ''
export interface RawMaterialType {
  price?: number | undefined
  material?: any
  id: string
  name?: string
  code?: string
  location?: string
  minStock?: number
  isLessThanStock?: boolean
  createdAt?: Date
  updatedAt?: Date
  rawMaterialHistories?: RawMaterialHistoryType[]
  uom?: StandardType
  organization?: OrganizationType
  unitPrice?: number
  puchaseStock?: number
  purchaseOrder?: string
  type?: MaterialTypeList
  stock?: number
  usedStock?: number
  totalStock?: number
  totalPrice?: number
  totalPricePurchase?: number
  qty?: number
}

export type RawMaterialFormData = {
  organizationId: string
  uomId: string
  name: string
  code: string
  location: string
  minStock: number | undefined
  purchaseOrder: string
  type?: MaterialTypeList
  qty: number | undefined
  price: number
  date: Date | null
}

export type RawMaterialPaging = Paging<RawMaterialType>

export type RawMaterialListParams = {
  name?: RawMaterialType['name']
  organization?: OrganizationType['id']
  code?: RawMaterialType['code']
  type?: RawMaterialType['type']
  location?: RawMaterialType['location']
}

export type RawMaterialPagingParams = PagingParams & {
  name?: RawMaterialType['name']
  organization?: OrganizationType['id']
  code?: RawMaterialType['code']
  organizationName?: OrganizationType['id']
  location?: RawMaterialType['location']
  sort?: `name:${'asc' | 'desc'}` | `date:${'asc' | 'desc'}` | `isLessThanStock:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export interface RawMaterialStock {
  rawMaterialId: RawMaterialType['id']
  qty: number
  date: Date
}

export type RawMaterialUsedFormData = {
  used: RawMaterialStock[]
} & ArgsOptions

export type RawMaterialExportCsvParam = {
  organization?: OrganizationType['id']
  name?: RawMaterialType['name']
  code?: RawMaterialType['code']
  location?: string
} & ArgsOptions

/**
 * RAW MATERIAL HISTORY PURCHASE
 */
export interface RawMaterialHistoryType {
  id: string
  qty?: number
  qtyAccepted?: number
  used?: number
  price?: number
  date?: Date
  dateAccepted?: Date
  user?: UserDetail
}

export interface RMHistoryPurchaseType extends RawMaterialHistoryType {
  id: string
  purchaseOrder?: string
  qty?: number
  price?: number
  unitPrice?: number
  date?: Date
  rawMaterial?: RawMaterialType
  user?: UserDetail
}

export type RMHistoryPurchaseFormData = {
  rawMaterialId: string
  purchaseOrder: string
  qty: number
  price: number
  date: Date
} & ArgsOptions

export type RMHistoryPurchasePaging = Paging<RMHistoryPurchaseType>

export type RMHistoryPurchaseListParams = {
  rawMaterialId?: RawMaterialType['id']
}

export type RMHistoryPurchasePagingParams = PagingParams & {
  rawMaterialId?: RawMaterialType['id']
} & ArgsOptions

/**
 * RAW MATERIAL HISTORY ACCEPTANCE
 */

export interface RMHistoryAcceptanceType extends RawMaterialHistoryType {
  id: string
  purchaseOrder?: string
  qty?: number
  qtyAccepted?: number
  used?: number
  price?: number
  date?: Date
  dateAccepted?: Date
  user?: UserDetail
  consignee?: UserDetail
  rawMaterial?: RawMaterialType
}

export type RMHistoryAcceptanceFormData = {
  qtyAccepted: RawMaterialFormData['qty']
  dateAccepted: RawMaterialFormData['date']
} & ArgsOptions

export type RMHistoryAcceptancePaging = Paging<RMHistoryAcceptanceType>

export type RMHistoryAcceptancePagingParams = PagingParams & {
  rawMaterialId?: RawMaterialType['id']
}
