import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { DivisionType } from '@app/model/Division'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { BlockType } from './Block'
import { SubActivityType } from './SubActivity'
import { RawMaterialType } from './RawMaterial'


export interface RKBFormData {
  id?: string
  year?: any
  month?: any
  divisionId?: string
  subActivityId?: string
  rkbBlock?: RKBBlockType[]
  rkbMaterial?: RKBMaterialType[]
}

export interface RKBBlockType {
  blockId?: string
  block?: BlockType
  qty?: number
  ratio?: number
  hkPerHa?: number
  hkAmmount?: number
}

export interface RKBMaterialType {
  blockId?: string
  qty?: number
  rawMaterial?: RawMaterialType
  materials?: MaterialsType[]
}

export interface MaterialsType {
  rawMaterialId?: string
  qty?: number
}


export interface RKBType {
  rkbMaterials: any
  rkb?: RKBResType
  docs?: RKBDocsType[]
}

export type RKBPaging = Paging<RKBType>

export interface RKBTypeSummary {
  docs: any
  rkb?: RkbSummary
  harvest?: HarvestSummary[]
  takeCare?: TakeCareSummary[];
  material?: MaterialSummary[];
}
export interface RkbSummary {
  division?: DivisionType;
  year?: number;
  month?: number;
  totalCostPerKg?: number;
  totalCostPerHa?: number;
  totalCostPlanning?: number;
}

export interface HarvestSummary {
  id?: string;
  subActivity?: SubActivityType;
  uom?: StandardType;
  qty?: number;
  harvestPerKg?: number;
  totalCostPerKg?: number;
  total?: number;
}

export interface TakeCareSummary {
  id?: string;
  subActivity?: SubActivityType;
  uom?: StandardType;
  qty?: number;
  takeCarePerHa?: number;
  totalCostPerHa?: number;
  total?: number;
}

export interface MaterialSummary {
  id?: string;
  rawMaterial?: RawMaterialType;
  qty?: number;
  price?: number;
  totalPrice?: number;
  total?: number;
}
export interface RKBResType {
  id?: string
  subActivity?: {
    id?: string
    accountNumber?: string
    name?: string
    description?: string
    category?: string
  }
  division?: DivisionType
}

export interface RKBDocsType {
  id?: string
  block?: BlockType
  ratio?: number
  qty?: number
  hkPerHa?: number
  hkAmmount?: number
  rkbMaterial?: RKBMaterialTye[]
  rkbMaterials?: any[]
}

export interface RKBMaterialTye {
  id?: string
  rawMaterial?: {
    id?: string
    name?: string
    code?: string
    location?: string
    minStock?: number
    isLessThanStock?: Boolean
    isDelete?: boolean
    createdAt?: Date
    createdBy?: User
    updatedAt?: Date
    updatedBy?: User
    deletedAt?: Date
    uom?: {
      id?: string
      name?: string
    },
    qty?: string
  },
  qty?: string
}

export interface RKBDetailType {
  id?: string
  year?: number
  month?: number
  createdAt?: string
  createdBy?: string
  updatedAt?: string
  division?: DivisionType
  subActivity?: SubActivityType
  rkbBlocks?: RKBBlockType[]
  rkbMaterials?: RKBMaterialType[]
  rkb?: RKBResType
}

export type RKBResExtendType = & RKBResType & {
  harvest?: HarvestDetailRKB[]
  takeCare?: TakeCareDetailRKB[]
  material?: MaterialDetailRKB[]
}

export interface HarvestTakeCareMaterialType {
  id?: string
  subActivity?: {
    id?: string
    accountNumber?: string
    name?: string
    description?: string
    category?: string
  },
  uom?: {
    id?: string
    name?: string
  }
}

export type HarvestDetailRKB = {
  qty?: number
  harvestPerKg?: number
  totalCostPerKg?: number
  total?: number
}

export type TakeCareDetailRKB = & HarvestTakeCareMaterialType & {
  qty?: number
  takeCarePerHa?: number
  totalCostPerHa?: number
  total?: number
}

export type MaterialDetailRKB = & HarvestTakeCareMaterialType & {
  id?: string
  rawMaterial?: {
    id?: string
    name?: string
    code?: string
    location?: string
    minStock?: number
    isLessThanStock?: boolean
    isDelete?: boolean
    createdAt?: Date
    createdBy?: User
    updatedAt?: Date
    updatedBy?: User
    deletedAt?: Date
    uom?: {
      id?: string
      name?: string
    },
    qty?: string
  },
  qty?: number
  price?: number
  totalPrice?: number
  total?: number
}

export type RKBDetailParam = {
  divisionId?: string
  year?: string
  month?: string
  subActivityId?: string
}

export type RKBPagingParams = PagingParams & {
  divisionId?: string
  year?: string
  month?: string
  subActivityId?: string
  typeSubActivityId?: string
  blockCode?: string
  materialName?: string
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `rkbBlocks_blockCode:${'asc' | 'desc'}`
}

export type RKBSummaryParams = {
  divisionId?: string
  year?: string
  month?: string
  subActivityId?: string
}

export type RKBExportParams = {
  divisionId: string
  year: string
  month: string
} & ArgsOptions
