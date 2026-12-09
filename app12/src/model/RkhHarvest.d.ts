import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { User } from '@app/model/User'
import { AkpType } from './Akp'
import { BlockType } from './Block'
import { EmployeeType } from './Employee'
import { RkhType } from './Rkh'
import { RoleType } from './Role'
import { SubActivityType } from './SubActivity'
import { TaxationType } from './Taxation'
import { BkmType } from './Bkm'

export interface CRUD {
  rkhId?: string
  taxationId?: string
  organizationId?: string
  divisionId?: string
  blockId?: string
  blockArea?: number
  harvestChapel?: BlockType['harvestChapel']
  harvestDate?: Date
  numberOfEmployees?: number
  kilogram?: number
  totalBunches?: number
  harvestForeman?: User | string
  roleId?: string
  typeEmployeeId?: string
  qty?: any
  cost?: any
  worker?: rkhActivity[]
}

export interface RkhHarvestListType {
  id: string
  numberTaxation?: TaxationType['numberTaxation']
  harvestChapel?: BlockType['harvestChapel']
  akpPercent?: AkpType['akpPercent']
  sph?: TaxationType['sph']
  totalHectares?: TaxationType['totalHectares']
  HectareRestOfToday?: TaxationType['HectareRestOfToday']
  HectareRestOfTommorow?: TaxationType['HectareRestOfTommorow']
  ripeFruit?: TaxationType['ripeFruit']
  bjr?: TaxationType['bjr']
  kilogram?: TaxationType['kilogram']
  calculationReference?: TaxationType['calculationReference']
  numberOfEmployees?: TaxationType['numberOfEmployees']
  kilogramPerHk?: TaxationType['kilogramPerHk']
  taxation?: TaxationType
  isHaveRkh?: boolean
  lastUpdatedRkh?: Date
  totalHkRealization?: number
  realizationHectareArea?: number
  totalHkPlan?: number
  createdRkh?: Date
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  akp?: AkpType
  rkhList?: RkhList
  block?: BlockType
  user?: User
  totalPlanHk?: number
  totalActualHk?: number
  costPlan?: number
  actualCost?: number
  planHectareArea?: number
  actualHectareArea?: number
  totalPlanHectare?: number
  totalActualHectare?: number
  subActivity?: SubActivityType['name']
  rkhHarvestId?: string
  rkhActivities?: RkhActiviesType
  bkm?: BkmType
}

export interface RkhList {
  id?: string,
  category?: string,
  hectaresTomorrow?: number,
  totalPlanHectare?: number,
  totalActualHectare?: number,
  costPlan?: number,
  actualCost?: number,
  createdAt?: Date
  updatedAt?: Date
  deletedBy?: User
  rkhActivities?: rkhActivity[]
}

export interface rkhActivity {
  id?: string
  typeEmployee?: StandardType
  category?: string
  qty?: number
  cost?: number
  role?: RoleType
}

export interface RkhHarvestType {
  id: string
  kilogram?: number
  harvestChapel?: string
  akp?: any
  bkm?: BkmType
  category?: string
  hectaresTomorrow?: number
  totalPlanHectare?: number
  totalActualHectare?: number
  costPlan?: number
  actualCost?: number
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  block?: BlockType
  taxation?: TaxationType & AkpType
  subActivity?: string
  rkhActivities?: RkhActiviesType
  planHectareArea?: number
  actualHectareArea?: number
  totalPlanHectare?: number
  realizationHectareArea?: number
  totalHkPlan?: number
  totalHkRealization?: number
  totalActualHectare?: number
  subActivity?: SubActivityType['name']
  rkhHarvestId?: string
  rkhActivities?: RkhActiviesType
  totalPlanHk?: number
  totalActualHk?: number
  ripeFruit?: number
}

export interface RkhActiviesType {
  worker: workerActivitiesType
}

export interface workerActivitiesType {
  totalCostPlan: number
  totalActualCost: number
  totalPlanHk: number
  totalActualHk: number
  workers: workerListType[]
}

export interface workerListType {
  id: string
  category?: string
  role?: RoleType
  typeEmployee?: StandardType
  qty?: number
  cost?: number
}

export interface RkhHarvestFormData {
  rkhId: string
  taxationId: string
  worker: WorkerRkhHarvest[]
}

export interface WorkerType {
  id?: string
  typeEmployeeId?: string
  roleId?: string
  qty?: number
  cost?: number
}
export interface WorkerRkhHarvest {
  id?: string
  typeEmployeeId?: string
  qty?: number
  cost?: number
}

// export type RkhHarvestPaging = Paging<RkhHarvestType>
export type RkhHarvestPaging = Paging<RkhHarvestListType>

export type RkhHarvestPagingParams = PagingParams & {
  month?: any
  rkhId?: any
  block?: BlockType['code']
  sort?: `numberRkh:${'asc' | 'desc'}` | `lastUpdatedRkh:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `code:${'asc' | 'desc'}`
}

export type RkhHarvestExportParams = {
  rkhHarvestId?: string
} & ArgsOptions
