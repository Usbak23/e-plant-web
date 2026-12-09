import { GeoJSON } from 'geojson'
import { Paging, PagingParams } from '@app/model/Base'
import { BlockType } from '@app/model/Block'
import { User, UserDetail } from '@app/model/User'
import { DivisionType } from '@app/model/Division'
import { SubActivityType } from '@app/model/SubActivity'
import { ItemType } from './Item'
import { RawMaterialHistoryType, RawMaterialType } from './RawMaterial'

export type RequestType = 'Alat' | 'Material' | 'Transportasi' | 'Uang Tunai'
export type StatusType = 'Menunggu Persetujuan' | 'Disetujui' | 'Ditolak'
export type RequestTypeParams = RequestType | ''
export type RequestTypeParamsWithEmptyValue = RequestType | ''

export interface MyRequestHistoryType {
  id?: string
  user?: UserDetail
  status?: StatusType
  date?: string
  notes?: string
  json?: string
}

export interface MyRequestBlocks {
  id: string
  block?: BlockType
}

export interface MyRequestType {
  id: string
  date?: string | null
  type?: RequestTypeParamsWithEmptyValue
  requestNumber?: string
  purpose?: string
  name?: string
  blocks?: string,
  qty?: number
  status?: StatusType
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  division?: DivisionType
  subActivity?: SubActivityType
  user?: UserDetail
  item?: ItemType
  material?: RawMaterialType
  requestOrd?: number
  requestHistories?: MyRequestHistoryType[]
  requestBlocks?: MyRequestBlocks[]
}

export type MyRequestFormData = {
  divisionId: DivisionType['id']
  blockId?: any[]
  selectBlockId?: any
  subActivityId?: SubActivityType['id']
  date: MyRequestType['date']
  dateString?: MyRequestType['date']
  user?: UserDetail['name']
  type?: MyRequestType['type']
  itemId?: ItemType['id']
  purpose: MyRequestType['purpose']
  requestOrd?: number
  materialId?: string
  name?: MyRequestType['name']
  qty?: any
  valueType?: boolean
}

export type RequestReasonFormData = {
  MyRequestId?: string
  status?: MyRequestType['status']
  notes?: string
}

export type MyRequestPaging = Paging<MyRequestType>

export type MyRequestListParams = {
  search?: string
  type?: RequestType
  userId?: string
  month?: string
  year?: string
  divisionId?: DivisionType['id']
}

export type MyRequestPagingParams = PagingParams & {
  sort?: `requests_status:${'asc' | 'desc'}` | `requests_createdAt:${'asc' | 'desc'}` | `requests_updatedAt:${'asc' | 'desc'}` | `user_name:${'asc' | 'desc'}`
  search?: string
  type?: RequestTypeParams
  userId?: string
  userName?: string
  requestNumber?: string
  month?: string
  status?: string
  year?: string
  divisionId?: DivisionType['id']
  blockCode?: BlockType['code']
}
