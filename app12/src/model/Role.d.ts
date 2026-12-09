import { PagingParams } from './Base'
import { OrganizationType } from '@app/model/Organization'
import { ArgsOptions } from '@app/model/ComponentProps'
import { Role } from '@domain/services/e-plantation/Role'

export type RoleCategory = 'Panen' | 'Rawat' | 'Transportasi'

export interface RoleModule {
  id: string
  name?: string
  children?: RoleModule[]
}

export interface RoleModuleAccess {
  id: string
  slug?: string
  name?: string
}

export interface RoleType {
  id: string,
  name?: string,
  roleCategory?: RoleCategory[]
  createdAt?: Date
  updatedAt?: Date
  organization?: OrganizationType
  modules?: RoleModule[]
  isSuperAdmin?: boolean
  roleModules?: RoleModuleAccess[]
  grade?: number
}


export type RoleFormData = {
  name: string
  roleCategory: RoleCategory[]
  organizationId: string
  modules: string[]
  grade: number
}

export type RoleListParams = {
  organizationId?: OrganizationType['id']
  search?: string
}


export type RolePaging = Paging<RoleType>

export type RolePagingParams = PagingParams & {
  name?: string
  organizationName?: OrganizationType['name']
  moduleAccess?: string
  organization?: OrganizationType['id']
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type RolesExportParams = {
  name?: string
} & ArgsOptions