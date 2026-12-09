import {Paging, PagingParams, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {DivisionType} from '@app/model/Division'
import {User} from '@app/model/User'
import {GeoJSON, GeoJsonTypes} from 'geojson'
import {OrganizationType} from './Organization'

export type FilterBlockType = { 
  organizations?: any
  divisions?: any
  blocks?: any
}

export interface BlockType {
  id: string
  code?: string
  sph?: any
  blockArea?: number
  usedArea?: number | null
  unusedArea?: number | null
  totalTree?: number
  plantingYear?: any
  // plantingYear?: string[]
  harvestChapel?: string
  position?: string
  numberOfLine?: number
  varieties?: string[]  // ini diganti dulu
  fileGeoJson?: string
  tphs?: number
  bjr?: any
  division?: DivisionType
  harvestForeman?: User
  careForeman?: User
  harvestClerk?: User
  plantingYears?: plantingYearType[]
  geoJson?: GeoJSON
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
  totalTreeEachYear?: any
  blockAreaEachYear?: any
}

export type BlockFormData = {
  organizationId: string
  divisionId: string
  code: string
  bjr?: any
  blockArea: number | undefined
  usedArea?: number | null
  unusedArea?: number | null
  // totalTree: number | undefined
  // plantingYear: string[]
  harvestChapel: string
  numberOfLine: number | undefined
  varieties: string[]
  harvestForeman?: any
  careForeman?: any
  harvestClerk?: any
  fileGeoJson?: string
  plantingYears?: plantingYearType[]
  geoJson: GeoJSON | any
  plantingYear?: any
  sph?: any
  totalTreeEachYear?: any
  blockAreaEachYear?: any
}

export interface plantingYearType { 
  id?: string
  plantingYear?: any
  totalTreeEachYear?: any
  blockAreaEachYear?: any
}

export type BlockPaging = Paging<BlockType>

export type BlockListParams = {
  division?: DivisionType['id']
  organization?: OrganizationType['id']
  organizations?: any
  divisions?: any
  blocks?: any
  code?: BlockType['code']
  divisionName?: DivisionType['name']
}

export type BlockPagingParams = PagingParams & BlockListParams & {
  sort?: `code:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type BlockExportParams = {
  // divisionId?: string
  // code?: string
} & ArgsOptions