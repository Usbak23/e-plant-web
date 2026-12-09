import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { User } from '@app/model/User'
import { CategoryItem } from '@domain/services/e-plantation/CategoryItem'
import { BlockType } from './Block'
import { DivisionType } from './Division'
import { EmployeeType } from './Employee'
import { ItemType } from './Item'
import { RawMaterialType } from './RawMaterial'
import { RkhType } from './Rkh'
import { workerListType } from './RkhHarvest'
import { RoleType } from './Role'
import { SubActivityType } from './SubActivity'

export type StatusType = 'open' | 'close'

export interface RkhTakeCareType {
  totalHkPlan: any
  totalActualHk: string
  id: string
  rkhId?: RkhType['id']
  qty?: number
  qtyMaterial?: number
  cost?: number
  realizationToThisDay?: number
  block?: BlockType
  totalHectares?: any
  subActivity?: SubActivityType
  hectaresTomorrow?: any
  hectareRestOfTommorow?: number
  subActivityId?: string
  status?: StatusType
  hectaresNow?: any
  totalPlanHectare?: number
  totalActualHectare?: number
  planHectareArea?: number
  totalHkRealization?: number
  totalHa?: number
  realizationToThisDay?: number
  totalHkRealization?: number
  realizationHectareArea?: number
  totalPlanHk?: number
  costPlan?: number
  actualCost?: number
  hkperha?: any
  totalPlanHk?: any
  hkPerHa?: any
  hkTotal?: number
  roleId?: string
  rkhActivities?: RkhActiviesType
  worker: WorkerType[]
  item?: ItemTransportasiType[]
  categoryId?: string
  itemId?: string
  tools?: toolsType
  materials?: materialType
  material: MaterialTakeCareType[]
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export interface RkhTakeCareFormData {
  totalHa?: number
  rkhId?: RkhType['id']
  blockId?: string
  blockArea?: any
  subActivityId?: string
  categoryId?: string
  itemId?: string
  totalHectares?: any
  hectaresNow?: any
  hkPerHa?: any
  hkperha?: any
  totalPlanHectare?: any
  totalPlanHk?: any
  hkTotal?: number
  qty?: any
  realizationToThisDay?: number,
  cost?: any
  price?: number
  worker?: WorkerType[]
  roleId?: string
  rawMaterialId?: string
  item?: ItemTransportasiType[]
  hectaresTomorrow?: any
  typeEmployeeId?: string
  organizationId?: string
  material?: MaterialTakeCareType[]
}


export interface MaterialTakeCareType {
  id?: string
  rawMaterial?: RawMaterialType
  qty?: any
  cost?: any
}

export interface ItemTransportasiType {
  id?: string
  category?: CategoryItemType
  item?: ItemType
  qty?: any
  cost?: number
}

export interface RkhActiviesType {
  worker?: workerActivitiesType
  item?: itemActivitiesType
  material?: materialActivitiesType
}

export interface materialActivitiesType {
  materials: materialsActivities[]
  totalActualCost: number
  totalActualMaterial: number
  totalCostPlan: number
  totalPlanMaterial: number
}

export interface materialsActivities {
  id: string,
  category: string,
  qty: any,
  cost: number,
  role: RoleType,
  item: ItemType,
  typeEmployee: EmployeeType,
  rawMaterial: RawMaterialType
}

export interface itemActivitiesType {
  totalCostPlan?: number
  totalActualCost?: number
  totalPlanTool?: number
  totalActualTool?: number
  items?: listToolsType[]
}

export interface WorkerType {
  id?: string
  name?: string
  typeEmployee?: {
    id?: EmployeeType['id']
    name?: EmployeeType['name']
  }
  category?: string
  qty?: number
  cost?: number
  role?: RoleType
}


export interface workerActivitiesType {
  totalCostPlan?: number
  totalActualCost?: number
  totalPlanHectare?: number
  totalActualHectare?: number
  workers?: workerListType[]
}


export interface workerListTakeCareType {
  id: string
  category: string
  role: RoleType
  qty: number
  cost: number
  item: string
  rawMaterial: string
}

export interface toolsType {
  totalCostPlan?: number
  totalActualCost?: number
  totalPlanTool?: number
  totalActualTool?: number
  items?: listToolsType[]
}

export interface listToolsType {
  id: string
  category?: CategoryItem['name']
  role?: string
  qty?: number
  cost?: number
  item?: ItemType
  rawMaterial?: RawMaterialType
}

export interface materialType {
  totalCostPlan: number
  totalActualCost: number
  totalPlanMaterial: number
  totalActualMaterial: number
  material_list: listToolsType[]
}

export type RkhTakeCareListParams = {
  numberRkh?: string
  year?: string
  month?: string
}

export interface RkhTakeCareListType {
  harvest?: {
    harvestAchievement?: number,
    target?: number
    achieved?: number
  }
  takeCare?: {
    takeCareAchievement?: number
    target?: number
    achieved?: number
  }
  docs?: RkhTakeCareListDocs[]
}

export interface RkhTakeCareListDocs {
  id?: string
  temp?: string
  category?: string
  hectaresTomorrow?: any
  costPlan?: number
  actualCost?: number
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  subActivity?: SubActivityType
  block?: BlockType
  rkh?: RkhType
  planHectareArea?: number
  actualHectareArea?: number
  totalPlanHk?: number
  totalActualHk?: number
  rkhActivities?: {
    worker?: {
      totalCostPlan?: number
      totalActualCost?: number
      totalPlanHectare?: number
      totalActualHectare?: number
      workers?: WorkerType[]
    },
    item?: {
      totalCostPlan?: number
      totalActualCost?: number
      totalPlanItem?: number
      totalActualItem?: number
      items?: ItemType[]
    },
    material?: {
      totalCostPlan?: number
      totalActualCost?: number
      totalPlanMaterial?: number
      totalActualMaterial?: number
      materials?: listToolsType[]
    }
  }
}


export type RkhTakeCarePaging = Paging<RkhTakeCareType>

export type RkhTakeCarePagingParams = PagingParams & {
  block?: BlockType['code']
  subActivity?: SubActivityType['name']
  date?: any
  rkhId?: string
  code?: BlockType['code']
  month?: any
  sort?: `numberRkh:${'asc' | 'desc'}` | `isHaveRkh:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | ` numberRkh-Take-Care:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `code:${'asc' | 'desc'}`
}

export type RkhTakeCareExportParams = {
  rkhTakeCareId?: string
} & ArgsOption