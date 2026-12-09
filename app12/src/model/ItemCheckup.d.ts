import {CategoryItem} from "@domain/services/e-plantation/CategoryItem"
import {Paging, PagingParams, StandardType} from "./Base"
import {DivisionType} from "./Division"
import {OrganizationType} from "./Organization"
import {User, UserDetail} from "./User"
import {MasterItem} from "@domain/services/e-plantation/MasterItem"
import {ItemType} from "./Item"
import {SubActivityType} from "./SubActivity"
import {EmployeeType} from "./Employee"
import {BlockType} from "./Block"
import {materialType} from "./RkhTakeCare"
import {RawMaterialType} from "./RawMaterial"
import {ArgsOptions} from "./ComponentProps"
import { Block, Material } from "./Rkt"

export interface BlockTypeItemCheckup {
  blockId?: string
  materialId?: string
  qty?: number
  uomId?: string
  price?: number
  totalPrice?: number
}

export interface BlocksTypeItemCheckupType {
  qty?: number
  price?: number
  totalPrice?: number
  blockId?: BlockType['id']
  materialId?: RawMaterialType['id']
  uomId?: StandardType['id']
  uom?: StandardType
  block: Block
  material: RawMaterialType
}

export interface ItemCheckupFormData {
  organizationId?: string
  subActivityName?: string
  subActivityCode?: string
  divisionId?: string
  description?: string
  itemId?: string
  employee?: UserDetail['name']
  categoryItemId?: string
  itemMasterId?: string
  subActivityId?: string
  date?: any
  driver?: string
  time?: string | undefined
  kmStart?: number
  kmEnd?: number
  kmCalculation?: number
  bbmBase?: number
  bbmTaken?: number
  bbmUsed?: number
  uomId?: string
  workResult?: number | undefined
  oilSae?: any
  typeLoadId?: string
  oilLiter?: number
  unitLoadId?: string
  totalLoad?: number
  costLoad?: number
  materials?: MaterialTypePayload[]
  blocks: Array<BlocksTypeItemCheckupType>
}

export type BlockTypePayload = {
  blockId?: string,
  materialId?: string,
  qty?: number,
  uomId?: string,
  price?: number,
  totalPrice?: number
}

export interface ItemCheckupType {
  id: string
  employee?: UserDetail['name']
  date?: any
  organizationId?: string
  time?: string
  driver?: any
  totalLoad?: number
  costLoad?: number
  kmStart?: number
  kmEnd?: number
  kmCalculation?: number
  bbmBase?: number
  bbmTaken?: number
  bbmUsed?: number
  workResult?: number
  oilSae?: any
  oilLiter?: number
  description?: string
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  deletedAt?: Date
  item?: ItemType
  division?: DivisionType
  typeLoad?: StandardType
  unitLoad?: StandardType
  subActivity?: SubActivityType
  user?: any
  materials?: RawMaterialType[]
  uom?: StandardType
  blocks?: Array<BlocksTypeItemCheckupType>
}

export type ItemCheckupPaging = Paging<ItemCheckupType>

export type ItemCheckupPagingParams = PagingParams & ItemCheckingParams & {
  itemId?: ItemType['id']
  subActivityAccountNumber?: string
  subActivityName?: string
  year?: string | null | undefined
  month?: string | null | undefined
  accountNumber?: SubActivityType['accountNumber']
  name?: SubActivityType['name']
  code?: BlockType['code']
}

export type ItemCheckupParams = {
  organizationName?: OrganizationType['name']
  sort?: `user_name:${'asc' | 'desc'}` | `itemCheckups_createdAt:${'asc' | 'desc'}` | `itemCheckups_updatedAt:${'asc' | 'desc'}` | null
  divisionName?: DivisionType['name']
  organizations?: any
  divisions?: any
  categoryItems?: any
  masterItems?: any
  items?: any
} & ArgsOptions

export interface FilterBKMTractionType {
  organizations?: any
  divisions?: any
  categoryItems?: any
  masterItems?: any
  items?: any
}