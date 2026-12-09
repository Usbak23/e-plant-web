import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { DivisionType } from '@app/model/Division'
import { BlockType } from '@app/model/Block'
import { OrganizationType } from '@app/model/Organization'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { ItemType } from '@app/model/Item'

export type GardenTonnageListByType = 'all' | 'withoutPks' | 'withPks'

export type DecisionType = 'Diterima' | 'Ditolak'

export type longStalkType = 'Panjang' | 'Pendek'

export type etcType = 'Restan' | 'Pasir' | 'Basah' | 'Kotor'

export interface GardenTonnageFormDataUpload {
  organizationId?: string
  divisionId?: string
  date?: string
  file?: File | null,
  callback?: (e: any) => void
}

export interface GardenTonnagePKS {
  id?: string
  date?: string
  poNumberPks?: string
  driver?: User
  grossWeight?: number
  tareWeight?: number
  refraksi?: number
  tenera?: number
  dura?: number
  total?: number
  halfRipe?: number
  raw?: number
  abnormal?: number
  peram?: number
  jangkos?: number
  rottenLooseFruit?: number
  rubbish?: number
  lateRipe?: number
  fruitReturned?: number
  decision?: string
  longStalk?: string
  etc?: string,
  createdAt?: Date
  updatedAt?: Date
  updatedBy?: User
  deletedAt?: Date
}

export interface GardenTonnageType {
  id?: string
  date?: string
  grossWeight?: number
  poNumber?: string
  tareWeight?: number
  netto?: number
  janjang?: number
  bjr?: number
  status?: 'draft' | 'submitted'
  createdBy?: User
  organization?: OrganizationType
  driver?: string
  item?: ItemType
  tonnagePks?: GardenTonnagePKS
  gardenTonnageBlocks?: GardenTonnageBlocksType[]
  isDelete?: boolean
  createdAt?: Date
  updatedAt?: Date
  updatedBy?: User
}

export type GardenTonnageFormData = {
  poNumber?: string
  date?: string
  janjang?: any
  bjr?: any
  organizationId?: string
  driverId?: string
  driver?: string
  itemId?: string
  grossWeight?: number
  tareWeight?: number
  netto?: number
  status?: 'draft' | 'submitted'
  gardenTonnageBlocks?: GardenTonnageBlocksType[]
}

export interface GardenTonnageBlocksType {
  blockId?: string
  block?: BlockType
  totalJanjang?: number
}

export type GardenTonnagePaging = Paging<GardenTonnageType>

export type GardenTonnageListParams = {
  date?: string
  organizationId?: OrganizationType['id']
  type?: GardenTonnageListByType
  itemId?: string
}

export type GardenTonnagePagingParams = PagingParams & {
  organizationId?: OrganizationType['id']
  poNumber?: string
  driver?: string
  item?: string
  date?: string
  sort?: `poNumber:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type GardenTonnageExportParams = {
  date?: string
  year?: number
  month?: number
  organizationId?: OrganizationType['id']
} & ArgsOptions
