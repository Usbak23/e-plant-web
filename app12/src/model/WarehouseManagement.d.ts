import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { UserDetail } from '@app/model/User'
import { BkmTakeCareType } from './BkmTakeCare'
import { BlockType } from './Block'
import { MyRequestType } from './MyRequest'
import { MaterialTypeList } from './RawMaterial'

export type StatusType = 'Menunggu Persetujuan' | 'Dikeluarkan' | 'Dibatalkan'

export type RequestModuleType = 'MyRequest' | 'BkmTakecare'

export type TypeStatusRequest = 'Menunggu Persetujuan' | 'Dikeluarkan'

export interface WarehouseManagementType {
  id: string
  requestNumber?: string
  name?: string
  date?: string
  requestModule?: string
  requestType?: string
  materialType?: string
  user?: UserDetail
  status?: StatusType
  notes?: string
  material?: RawMaterialWarehoueType
  item?: number
  request?: MyRequestType
  bkmTakecare?: BkmTakeCareType
  bpus?: WarehouseBPUSType[]
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  bpus: []
}

export type WarehouseBPUSType = {
  request: any
  kgPerPokok: number
  tonnage: number
  kgPerUntil: number
  block?: BlockType
}

export type WarehouseApproveFormData = {
  managementWarehouseId?: string
  status?: string
  notes?: string
}

export type RawMaterialWarehoueType = {
  id: string
  name?: string
  code?: string
  location?: string
  minStock?: number
  isLessThanStock?: boolean
  type?: MaterialTypeList
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  uom?: StandardType
  stock?: number
}

export type BPUSFormDataType = {
  blockId?: string
  kgPerPokok?: number
  tonnage?: number
  kgPerUntil?: number
}

export type WarehouseBPUFormData = {
  managementWarehouseId?: string
  bpus?: BPUSFormDataType[]
}

export type WarehouseBPUExtensionFormData = & WarehouseBPUFormData & {
  name?: WarehouseManagementType['name']
  date?: WarehouseManagementType['date']
}

export type WarehousePaging = Paging<WarehouseManagementType>

export type WarehousePagingParams = PagingParams & {
  sort?: `managementWarehouse_name:${'asc' | 'desc'}` | `managementWarehouse_updatedAt:${'asc' | 'desc'}` | `managementWarehouse_createdAt:${'asc' | 'desc'}`
  divisionId?: DivisionType['id']
  month?: string
  year?: string
  managementWarehouseName?: string
  requestNumber?: string
  userName?: string
  status?: any
}