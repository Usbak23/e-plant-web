import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { OrganizationType } from '@app/model/Organization'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'

export type FilterDivType = {
  tmpListDivUniq?: any 
  organizations?: any
  divisions?: any
  assistantDivisions?: any
}

export interface DivisionType {
  id: string
  name?: string
  area?: number
  blocks?: number
  organization?: OrganizationType
  totalTree?: number
  totalUser?: number
  plantingYear?: string[]
  sph?: number
  assistantDivision?: User
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  usedArea?: number | null
  unusedArea?: number | null
}

export type DivisionFormData = {
  organizationId: string
  name: string
  area: number | null
  assistantDivision?: string
  usedArea?: number | null
  unusedArea?: number | null
}

export type DivisionPaging = Paging<DivisionType>

export type DivisionListParams = {
  organization?: OrganizationType['id']
  name?: Pick<DivisionType, 'name'>['name']
  type?: string
}

export type DivisionPagingParams = PagingParams & DivisionPagingParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
  name?: DivisionType['name']
  organization?: OrganizationType['id']
  divisions?: any
  organizations?: any
  assistantDivisions?: any
}

export type DivisionExportParams = {
  name?: string
  organization?: string
} & ArgsOptions