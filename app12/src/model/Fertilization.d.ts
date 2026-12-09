import { GeoJSON } from 'geojson'
import { Paging, PagingParams } from '@app/model/Base'
import { BlockType } from '@app/model/Block'
import { User } from '@app/model/User'
import { RktType } from '@app/model/Rkt'
import { RawMaterialType } from '@app/model/RawMaterial'

export interface FertilizationType {
  id: string
  rkt?: RktType
  material?: RawMaterialType
  block?: BlockType
  rotation?: number
  date?: string
  planKgPerPokok?: number
  realizationKgPerPokok?: number
  planTonnage?: number
  realizationTonnage?: number
  docs?: FertilizationType[]
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type FertilizationFormData = {
  rktId: string
  blockId: string
  materialId: string
  rotation: number | any
  date?: string
  dateString?: string
  realizationKgPerPokok: number | any
  realizationTonnage: number | any
}

export type FertilizationPaging = Paging<FertilizationType>

export type FertilizationPagingParams = PagingParams & {
  sort?: `fertilizations_createdAt:${'asc' | 'desc'}` | `fertilizations_updatedAt:${'asc' | 'desc'}`
  divisionId?: string
  month?: string
  year?: string
  subActivityId?: string
  materialId?: string
  blockCode?: string
  plantingYear?: string
  varieties?: string
}
