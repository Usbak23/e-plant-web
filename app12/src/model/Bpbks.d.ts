import { DivisionType } from '@app/model/Division'
import { ArgsOptions } from '@app/model/ComponentProps'
import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { TPHType } from '@app/model/TPH'
import { BlockType } from './Block'

export interface BPBKSType {
  bpbks: any
  totalDocs: number
  id: string
  date?: string
  totalLength?: number
  division?: DivisionType
  foreman?: User
  harvester?: User
  cutNumber?: number
  tphs?: TphsType[]
  docs?: DocsType[]
}

export interface AdditionalBPBKSType {
  bpbks?: {
    createdAt?: Date
    createdBy?: User
    updatedAt?: Date
    updatedBy?: User
    division?: DivisionType
    foreman?: User
    id?: string
    totalLength?: number
    totalReadyToSend?: number
  }
}


export interface DocsType {
  id?: string
  absent?: Boolean
  cutNumber?: string
  numberOfLength?: number
  loose?: number
  plantingYear?: string | number
  ripeFruitChecked?: number
  rawFruitChecked?: number
  lateRipeChecked?: number
  rottenFruitChecked?: number
  longHandleChecked?: number
  looseChecked?: number
  abnormalFruitChecked?: number
  sunburnFruitChecked?: number
  harvester?: User
  tph?: TPHType
  photoFruitFront?: string
  photoFruitBack?: string
  photoFruitSide?: string
  photoKrani?: string
  bpbks?: BPBKSInnerType
  gardenTonnage?: { id?: string; item?: { id?: string; name?: string; serialNumber?: string } }
}

export interface BPBKSInnerType {
  id?: string
  date?: Date
  totalLength?: number
  divisionId?: DivisionType
  foreman?: User
  gardenTonnage?: { id?: string; item?: { id?: string; name?: string; serialNumber?: string } }
}

export interface BPBKSFormData {
  divisionId?: string
  organizationId?: string
  date?: any
  foremanId?: string
  harvesterId?: string
  cutNumber?: number
  gardenTonnageId?: string
  tphs: TphsType[]
}

export interface BPBPKSFormDataUpdate {
  harvestId?: string
  cutNumber?: number
  tphId?: string
  numberOfLength?: number
  loose?: number
  ripeFruitChecked?: number
  rawFruitChecked?: number
  lateRipeChecked?: number
  rottenFruitChecked?: number
  longHandleChecked?: number
  looseChecked?: number
}

export interface TphsType {
  id?: string
  tphId?: string
  blockId?: string
  plantingYear?: string | number
  numberOfLength?: number
  loose?: number
  ripeFruitChecked?: number
  rawFruitChecked?: number
  lateRipeChecked?: number
  rottenFruitChecked?: number
  longHandleChecked?: number
  looseChecked?: number
  abnormalFruitChecked?: number
  sunburnFruitChecked?: number
  photoFruitFront?: File | string | null
  photoFruitBack?: File | string | null
  photoFruitSide?: File | string | null
  photoKrani?: File | string | null
}

export type BPBKSPaging = Paging<BPBKSType>

export type BPBKSListParams = {
  foremanId?: string
  divisionId?: string
  date?: string
}

export type BPBKSPagingParams = PagingParams & {
  name?: string
  blockName?: string
  foremanId?: string
  divisionId?: string
  date?: string
  sort?: `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `foreman:${'asc' | 'desc'}` | `bpbksTphs_createdAt:${'asc' | 'desc'}` | `harvester_nip:${'asc' | 'desc'}` | `bpbksTphs_updatedAt:${'asc' | 'desc'}` | `bkmEmployees_createdAt:${'asc' | 'desc'}` | `bpbksTphs_cutNumber:${'asc' | 'desc'}`
  nip?: string
  tph?: string | undefined
  block?: string
  cutNumber?: string
}

export type BPBKSEXportParams = {
  foremanId?: string
  divisionId?: string
  date?: string
} & ArgsOptions