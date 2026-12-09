import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { DivisionType } from '@app/model/Division'
import { BlockType } from '@app/model/Block'
import { OrganizationType } from '@app/model/Organization'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { ItemType } from '@app/model/Item'
import { GardenTonnageType } from '@app/model/GardenTonnage'
import { SPBType } from './Spb'

export interface GardenPKSFormDataUpload {
  organizationId?: string
  divisionId?: string
  date?: string
  file?: File | null,
  callback?: (e: any) => void
}

export interface GardenPKSType {
  docs: any
  id?: string
  gardenTonnage?: GardenTonnageType
  poNumber?: string
  poNumberPks?: string
  organization?: OrganizationType
  date?: string
  transactionDate?: string
  driver?: string
  item?: ItemType
  decision?: string
  grossWeight?: number | any
  janjang?: number
  bjr?: number
  tareWeight?: number | any
  refraksi?: number
  refraksiKg?: number
  nettoFirst?: number
  nettoSecond?: number
  tenera?: number
  dura?: number
  total?: number
  halfRipe?: number
  raw?: number
  abnormal?: number
  driver?: string
  fruitReturned?: number
  peram?: number
  jangkos?: number
  rottenLooseFruit?: number
  rubbish?: number
  lateRipe?: number
  longStalk?: string
  etc?: string
  fruitReturned?: number
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  spb?: SPBType
}

export type GardenPKSFormData = {
  spbId?: string;
  organizationId?: string;
  date?: any;
  datePKS?: Date | null;
  transactionDate?: Date | null;
  driver?: string;
  itemId?: string;
  decision?: string;
  grossWeight?: number | any;
  tareWeight?: number | any;
  nettoFirst?: number;
  nettoSecond?: number;
  janjang?: number;
  bjr?: number;
  refraksi?: number;
  refraksiKg?: number;
  dura?: number;
  total?: number;
  fruitReturned?: number;
  olira?: number;
  tenera?: number;
  halfRipe?: number;
  raw?: number;
  abnormal?: number;
  peram?: number;
  jangkos?: number;
  rottenLooseFruit?: number;
  rubbish?: number;
  lateRipe?: number;
  longStalk?: string;
  etc?: string;
}

export type GardenPKSPaging = Paging<GardenPKSType>

export type GardenPKSListParams = {
  date?: string
  organizationId?: OrganizationType['id']
}

export type GardenPKSPagingParams = PagingParams & {
  organizationId?: OrganizationType['id']
  date?: string
  poNumber?: string
  driverName?: string
  itemName?: string
  sort?: `foreman:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `poNumberPks:${'asc' | 'desc'}`
  driver?: string
  poNumber?: string
  item?: string
}

export type GardenPKSExportParams = {
  date?: string
  year?: number
  month?: number
  organizationId?: OrganizationType['id']
} & ArgsOptions
