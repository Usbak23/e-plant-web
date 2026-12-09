import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {DivisionType} from '@app/model/Division'
import {User} from '@app/model/User'
import {ArgsOptions} from '@app/model/ComponentProps'

export interface TotalUserType {
  allUser?: number
  userDivision?: number
  userNonDivision?: number
}

export interface OrganizationType {
  id: string
  name?: string
  address?: string
  phone?: string
  logo?: string | null
  manajerEstate?: User | null
  managerEstate?: User | null
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  divisions?: DivisionType[]
  province?: StandardType
  district?: StandardType
  organizationArea?: number | undefined
  usedArea?: number | null
  unusedArea?: number | null
  totalUser?: TotalUserType
}

export type OrganizationFormData = {
  name: string
  address: string
  provinceId: string
  districtId: string
  phone: string
  organizationArea: number | undefined
  usedArea?: number | null
  unusedArea?: number | null
  manajerEstate?: any
  managerEstate?: any
}

export type OrganizationPaging = Paging<OrganizationType>

export type OrganizationListParams = {
  name?: OrganizationType['name']
  type?: string
  organization?: OrganizationType['id']
}

export type OrganizationPagingParams = PagingParams & {
  name?: OrganizationType['name']
  district?: string
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type OrganizationExportParams = {
  name?: string

} & ArgsOptions
