import {Paging, PagingParams, StandardType} from "./Base"
import {BlockType} from "./Block"
import {DivisionType} from "./Division"
import {EmployeeType} from "./Employee"
import {ItemType} from "./Item"
import {OrganizationType} from "./Organization"
import {SubActivityType} from "./SubActivity"
import {UserDetail} from "./User"

export interface ItemCheckupType {
  id: string
  block?: BlockType
  item?: ItemType
  subActivity?: SubActivityType
  user?: UserDetail
  date?: any
  time?: string
  kmStart?: number | undefined
  kmEnd?: number | undefined
  kmCalculation?: number | undefined
  bbmBase?: number | undefined
  bbmTaken?: number | undefined
  bbmUsed?: number | undefined
  uom?: StandardType
  division?: DivisionType
  workResult?: number | undefined
  oilSae?: string
  oilLiter?: number | undefined
  employee?: UserDetail['name']
  driver?: string
  description?: string
}

export type ItemCheckupFormData = {
  divisionId?: string
  itemId?: string
  subActivityId: string
  date: string
  blockId?: string
  subActivityName?: string
  subActivityCode?: string
  time?: string | undefined
  division?: string
  kmStart?: number | undefined
  kmEnd?: number | undefined
  kmCalculation?: number | undefined
  bbmBase?: number | undefined
  bbmTaken?: number | undefined
  bbmUsed?: number | undefined
  uomId?: string
  workResult?: number | undefined
  oilSae?: string
  oilLiter?: number | undefined
  description?: string
  employee?: UserDetail['name']
  driver?: string
}

export type TimeItemCheckupFormData = {
  in: string
  out: string
  inDate?: null | Date,
  outDate?: null | Date
}

export type ItemCheckUpPaging = {
  docs: ItemCheckupType[]
}

export type ItemCheckupPaging = Paging<ItemCheckupType>

export type ItemCheckupPagingParams = PagingParams & {
  itemId?: ItemType['id']
  subActivityAccountNumber?: string
  organizationName?: OrganizationType['name']
  divisionName?: DivisionType['name']
  subActivityName?: string
  year?: string | null | undefined
  month?: string | null | undefined
  accountNumber?: SubActivityType['accountNumber']
  name?: SubActivityType['name']
  code?: BlockType['code']
  sort?: `user_name:${'asc' | 'desc'}` | `itemCheckups_createdAt:${'asc' | 'desc'}` | `itemCheckups_updatedAt:${'asc' | 'desc'}`
}

export interface FilterBKMTractionType {

}
