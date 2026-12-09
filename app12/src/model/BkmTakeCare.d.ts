import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {Bool} from 'reselect/es/types'
import {BkmEmployeeType, BkmType} from './Bkm'
import {BlockType} from './Block'
import {DivisionType} from './Division'
import {OrganizationType} from './Organization'
import {materialType} from './RkhTakeCare'
import {RoleType} from './Role'
import {SubActivityType} from './SubActivity'
import {User, UserDetail} from './User'

export interface BkmTakeCareType {
  bkmMaterials: any
  bkm: BkmRespTakeCareType
  docs: DocsRespBkmType[]
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

// It's type value for bkm
export interface BkmRespTakeCareType {
  id: string
  date?: Date
  status?: string
  division?: DivisionType
  foreman?: UserDetail
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

// it's type for Docs value
export interface DocsRespBkmType {
  id: string
  workResultHa?: number
  typeEmployee?: string
  wages?: number
  hkAmount?: number
  workDay?: string
  categoryChapel?: string
  user?: UserDetail
  role?: RoleType
  supervision?: SupervisionType
  workStatus?: TypeWorkstatus
  subActivity?: SubActivityType
  block?: BlockType
  bkmMaterials?: BkmMaterialsRespType[]
}

// it's type for value material
export interface BkmMaterialsRespType {
  material?: materiaBkmlType
  qty?: number
}

// it's type for value in sub material
export interface materiaBkmlType {
  id: string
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
  uom?: StandardType
  qty?: number
}


// FormCreate
export type BkmTakeCareFormData = {
  organizationId?: string
  roleId?: string
  divisionId?: string
  foremanId?: string
  date?: string
  userId?: string
  supervisionId?: string
  workStatusId?: string
  subActivityId?: string
  workday?: string
  typeEmployee?: string
  wages?: number
  bkmEmployee?: BkmMaterialsType[]
}

export type BkmMaterialsType = & BkmEmployeeType & {
  blockId?: string
  plantingYear?: any
  blockArea?: number
  workResultHa?: number
  typeEmployee?: string
  hkAmount?: number
  bkmMaterials?: BkmMaterials[]
}

// FormEdit
export interface BkmTakeCareFormEditData {
  divisionId?: string
  date?: string
  userId?: string
  supervisionId?: string
  subActivityId?: string
  workStatusId?: string
  blockId?: string
  workResultHa?: number
  hkAmount?: number
  workday?: string
  typeEmployee?: string
  wages?: number
  bkmMaterials?: BkmMaterials[]
}
export interface BkmMaterials {
  materialId?: string
  materialUnit?: string
  qty?: number
}

export type BkmTakeCarePaging = Paging<BkmTakeCareType>

export type BkmTakeCareExportParams = {
  divisionId: string
  foremanId: string
  date: string
  subActivityId: string
} & ArgsOptions

export type BkmTakeCarePagingParams = PagingParams & {
  divisionId?: DivisionType['id']
  date?: string
  foremanId?: string
  nip?: string
  name?: string
  block?: string
  workStatus?: string
  subActivityId?: string
  sort?: `bkmEmployees_createdAt:${'asc' | 'desc'}` | `bkmEmployees_updatedAt:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `user_nip:${'asc' | 'desc'}`
}