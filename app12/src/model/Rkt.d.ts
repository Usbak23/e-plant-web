import { PagingParams } from "./Base"
import { ArgsOptions } from "@app/model/ComponentProps"
import { SubActivityType } from "./SubActivity"
import { DivisionType } from "./Division"
import { BlockType } from "./Block"
import { OrganizationType } from "./Organization"
import { RawMaterialType } from "./RawMaterial"
import { MasterItemType } from "./MasterItem"
import { UserDetail } from "./User"
import { ItemType } from "./Item"

export type typeSubActivity = 'Panen' | 'Rawat' | 'Transportasi'

export type typeSubActivityRKB = 'Panen' | 'Rawat' | 'Material'

/*
 * RKT Type from getAllResponse 
 */
export interface RktType {
  rktItem: {
    id: string
    name?: string
    status?: string
    qty?: number
  },
  id: string
  year?: string
  status?: string
  lockRkt?: Boolean
  physicalPlanVolume?: number
  subActivity?: SubActivityType
  division?: DivisionType
  organization?: OrganizationType
  rktActivities?: RktActivitiesType[]
  user?: UserDetail
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export interface RktTypeAll {
  id: string
  year?: string
  status?: string
  lockRkt?: Boolean
  physicalPlanVolume?: number
  subActivity?: SubActivityType
  division?: DivisionType
  organization?: OrganizationType
  rktActivities?: RktActivitiesType[]
  user?: UserDetail
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export interface RktActivitiesType {
  id: string,
  category?: string,
  qty?: number,
  rotation?: number,
  physicalVolume?: number
  totalMaterial?: number,
  createdAt?: Date,
  createdBy?: Date,
  updatedAt?: Date,
  deletedAt?: Date,
  isDeleted?: boolean
}

export interface Organization {
  id: string;
  name: string;
  address: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: any;
}

export interface Division {
  id: string;
  name: string;
  area: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: any;
}

export interface SubActivity {
  id: string;
  accountNumber: string;
  name: string;
  description: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: any;
}

export interface RktMonth {
  id: string;
  month: number;
  qty: number;
  totalHa: number;
  janjang?: number;
  yield?: number;
  bjr?: number
}

export interface Block {
  id: string;
  code: string;
  blockArea: number;
  totalTree: number;
  plantingYear: string[];
  harvestChapel: number;
  numberOfLine: number;
  varieties: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: any;
}

export interface PhysicalVolume {
  id: string;
  category: string;
  qty: number;
  rotation: number;
  physicalVolume: number;
  totalMaterial: number;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  deletedAt?: any;
  rktMonths: RktMonth[];
  block: Block;
}

export interface RktMonth2 {
  id: string;
  month: number;
  qty: number;
  totalHk: number;
}

export interface Block2 {
  id: string;
  code: string;
  blockArea: number;
  totalTree: number;
  plantingYear: string[];
  harvestChapel: number;
  numberOfLine: number;
  varieties: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: any;
}

export interface Worker {
  id: string;
  category: string;
  qty: number;
  rotation: number;
  physicalVolume: number;
  totalMaterial: number;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  deletedAt?: any;
  rktMonths: RktMonth2[];
  block: Block2;
}

export interface RktMonth3 {
  id: string;
  month: number;
  qty: number;
}

export interface Block3 {
  id: string;
  code: string;
  blockArea: number;
  totalTree: number;
  plantingYear: string[];
  harvestChapel: number;
  numberOfLine: number;
  varieties: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: any;
}

export interface Material {
  id: string;
  category: string;
  qty: number;
  rotation: number;
  physicalVolume: number;
  totalMaterial: number;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  deletedAt?: any;
  rktMonths: RktMonth3[];
  rawMaterial: RawMaterialType
  block: Block3;
}

export interface RktActivities {
  physicalVolume: PhysicalVolume[];
  worker: Worker[];
  material: Material[];
}

export interface User {
  id: string;
  nip: string;
  email: string;
  password: string;
  passwordGenerate?: any;
  name: string;
  address: string;
  phoneNumber: string;
  gender: string;
  organization: string;
  approver?: any;
  token?: any;
  tokenExpired?: any;
  isApproved: boolean;
  isActive: boolean;
  registerDate: Date;
  isEmailConfirm: boolean;
  deletedAt?: any;
  costEmployee?: any;
}

// RKT NormDetail
export interface RktNormDetail {
  id: string
  year?: number
  assumtionPrice?: number
  hkPerHaHarvest?: number
  harvestCost?: number
  maintenanceCost?: number
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  organization?: OrganizationType
  activity?: {
    activity?: ActivityDetailNormType[]
    material?: RawMaterialDetailNormType[]
    item?: ItemMasterDetailNormType[]
  }
}

export interface ActivityDetailNorm {
  id?: string
  category?: string
  qty?: number
  price?: number
  rotation?: number
}


export interface RktDetail {
  physicalVolume: number
  id: string;
  year: number;
  status: string;
  lockRkt: boolean;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  deletedAt?: any;
  physicalPlanVolume?: number
  organization: Organization;
  division: Division;
  subActivity: SubActivity;
  rktActivities: RktActivities;
  user: User;
}

export interface RkhActivitiesType {
  worker?: RktFormType[]
}


/*
 *  NORM CREATE/UPDATE & DETAIL
*/

// Request body for create/update Norm Rkt
export interface RktFormNormaType {
  year?: number
  dateNorma?: Date
  organizationId?: string
  assumtionPrice?: number
  hkPerHaHarvest?: number
  harvestCost?: number
  maintenanceCost?: number
  activity?: NormaActivityType[]
  material?: NormaMaterialType[]
  itemMaster?: NormaItemMasterType[]
}

export interface NormActivitySummary {
  activity?: TypeShareActivity[]
  material?: TypeShareActivity[]
  item?: TypeShareActivity[]
}

export interface RktFormNormaDetailType {
  id?: string
  year?: number
  organization?: OrganizationType
  assumtionPrice?: number
  hkPerHaHarvest?: number
  harvestCost?: number
  maintenanceCost?: number
  activity?: NormActivitySummary
}

// Type Share I
export interface TypeShareQtyRotation {
  qty?: number
  rotation?: number
}

// Type Share II
export interface TypeShareQtyPrice {
  qty?: number
  price?: number
}

export interface TypeShareActivity {
  id?: string
  category?: string
  itemMaster?: ItemType
  price?: number
  qty?: number
  rotation?: number
  rawMaterial?: RawMaterialType
  subActivity?: SubActivityType
}

// Type for Activity when create/update Norm Rkt
export interface NormaActivityType extends TypeShareQtyRotation {
  subActivityId?: SubActivityType['id']
  subActivityName?: string
}

// Type for Material when create/update Norm
export interface NormaMaterialType extends TypeShareQtyPrice {
  rawMaterialId?: RawMaterialType['id']
  rawMaterialName?: string
  uomId?: string
  uom?: string
}

// Type form MasterItem when create/update Norm  
export interface NormaItemMasterType extends TypeShareQtyPrice {
  itemMasterId?: MasterItemType['id']
  itemMasterName?: string
}

export interface ItemMasterDetailNormType {
  id: string
  category?: string
  price?: number
  qty?: number
  rotation?: number
  rawMaterial?: RawMaterialType
  subActivity?: SubActivity
  itemMaster?: {
    createdAt?: string
    deletedAt?: string
    description?: string
    id: string
    name?: string
    updatedAt?: string
  }
}

// DETAIL NORM TYPE
export interface NormType {
  id: string
  year?: number
  organization?: OrganizationType
  assumtionPrice?: number
  hkPerHaHarvest?: number
  harvestCost?: number
  maintenanceCost?: number
  activity?: {
    activity?: ActivityDetailNormType[]
    material?: RawMaterialDetailNormType[]
    item?: ItemMasterDetailNormType[]
  }
}

// ActivityDetail
export interface ActivityDetailNormType extends TypeShareQtyRotation {
  id: string
  category?: string
  itemMaster?: string
  price?: number
  qty?: number
  rawMaterial?: string
  rotation?: number
  subActivity?: SubActivityType
}

// RawMaterialDetail
export interface RawMaterialDetailNormType extends TypeShareQtyPrice {
  id: string
  category?: string
  itemMaster?: string
  price?: number
  qty?: number
  rawMaterial?: RawMaterialType
  rotation?: number
  subActivity?: SubActivity
}

// ItemMasterDetail Norm
export interface RawMaterialDetailNormType extends TypeShareQtyPrice {
  itemMaster?: MasterItemType
}

// Type QueryParams Detail Norm 
export type NormDetailParams = {
  organizationId?: OrganizationType['id']
  year?: number
}

/*
 *  NORM/ITEM/DETAIL
*/

export interface DateEveryMonthType {
  month?: number
  qty?: number
}

export interface NormItemUpdate {
  itemMasterId?: MasterItemType['id']
  itemMasterName?: MasterItemType['id']
  unitBudget?: number
  dataEveryMonth?: DateEveryMonthType[]
}

// Type QueryParams Norm Item Detail same as with Type NormDetailParams

export interface NormItemDetailType {
  id?: string
  category?: string,
  qty?: number,
  price?: number,
  rotation?: number,
  maintenanceCost?: number,
  subActivity?: SubActivityType,
  rawMaterial?: RawMaterialType,
  itemMaster?: MasterItemType
  rktItems?: RKTItemsType[]
}

export interface RKTItemsType {
  id?: string
  year?: number
  unitBudget?: number
  status?: string
  organization?: OrganizationType
  itemMaster?: MasterItemType
  dataEveryMonth?: DateEveryMonthType[]
}

// Type norm/item/detail
export interface NormItemUpdateType {
  itemMaster?: NormItemUpdate[]
}

/*
 * CREATE RKT
*/

// TypeShare QTYMont
export interface TypesShareQtyMonth {
  month?: number
  qty?: number
}

// Type Element DateEveryMonth Physical Volume
export interface PhysicalVolumeRkt extends TypesShareQtyMonth {
  totalHa?: number
}

// Type PhysicalVolume
export interface PhysicalVolumeRktType {
  blockId?: BlockType['id']
  rotation?: number
  physicalVolume?: number
  dataEveryMonth?: PhysicalVolumeRkt[]
}

// Type WorkerRkt
export interface WorkerRkt extends TypesShareQtyMonth {
  totalHk?: number
}

// Type Worker
export interface WorkerRktType {
  blockId?: string
  qty?: number
  rotation?: number
  dataEveryMonth?: WorkerRkt[]
}

// Type Material
export interface MaterialRktType {
  rawMaterialId?: RawMaterialType['id']
  dataMaterial?: DataMaterialRktType[]
}

//  Type DataMaterial
export interface DataMaterialRktType {
  blockId?: string
  qty?: string | number
  price?: string
  rotation?: number
  totalMaterial?: number
  dataEveryMonth?: TypesShareQtyMonth[]
}

// Rkt Form Type
export interface RktFormType {
  year?: Date,
  organizationId?: string
  divisionId?: string
  subActivityId?: string
  // typeSubActivity?: string
  physicalVolume?: PhysicalVolumeRktType[]
  worker?: WorkerRktType[]
  material?: MaterialRktType[]
}

/*
 * RKT PUBLISH & LOCK
 */

export interface RktPublishLockType {
  year?: number
  organizationId?: string
  lock?: boolean
}

export type RktPaging = Paging<RktType>

export type RktPagingParams = PagingParams & {
  subActivity?: SubActivityType['name']
  organization?: OrganizationType['id']
  year?: string
  status?: string
  pendingApproval?: string
  sort?: `updatedAt:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `subActivity:${'asc' | 'desc'}`
}

/*
 * RKT Summary 
 */

export interface RktSummaryType {
  totalTonnage?: SummaryType
  workers?: WorkerSummaryType[]
  materials?: MaterialSummaryType[]
  itemMasters?: ItemMasterSummaryType[]
}

export interface SummaryType {
  total?: number
  dataTonnnage?: TonnageType[]
}

// Type Summary Material 
export interface MaterialSummaryType {
  rawMaterial?: RawMaterialType
  dataEveryMonth?: TypesShareQtyMonth[]
}

// Type Summary ItemMaster 
export interface ItemMasterSummaryType {
  itemMaster?: MasterItemType
  dataEveryMonth?: TypesShareQtyMonth[]
}

export interface TonnageType {
  name?: string
  dataEveryMonth?: TypesShareQtyMonth[]
}

// Workers Summary Type 
export interface WorkerSummaryType {
  subActivity?: SubActivityType
  dataEveryMonth?: TypesShareQtyMonth[]
}

export interface FormLock {
  year?: number,
  organizationId?: string
}

export type SummaryParams = {
  organizationId?: OrganizationType['id']
  year?: number | string
  subActivityId?: SubActivityType['id']
}

export type RktExportParams = {
  organizationId?: string
  year?: string
} & ArgsOptions

export type RktApproveForm = {
  id: string
} & ArgsOptions

export type RktRejectForm = {
  id: string
  reason?: string
} & ArgsOptions

export type RktStatus = 'draft' | 'approved' | 'rejected' | 'publish'