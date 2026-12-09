import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { User } from '@app/model/User'
import { BlockType } from './Block'
import { DivisionType } from './Division'
import { OrganizationType } from './Organization'

export interface AKPRespType {
  AKPListCardType
  docs: AkpType[]
}

export interface AKPListCardType {
  date?: string
  division?: DivisionType
}

export interface AkpType {
  id: string
  block?: BlockType
  numberAkp?: string
  harvestDate?: Date
  akpLines?: AkpLinesType[]
  user?: User
  akpPercent?: number
  isStandard?: Boolean
  totalTree?: number
  blockArea?: number
  totalBunches?: number
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type AkpFormData = {
  blockId: BlockType['id']
  division: DivisionType['id']
  organization: OrganizationType['id']
  totalTreeBlock: BlockType['totalTree']
  blockArea: any
  numberOfLine: any
  harvestDate: string
  akpLines: AkpLinesType[]
}

export type AkpPaging = Paging<AKPRespType>

export type AkpListParams = {
  numberAkp?: Pick<AkpType, 'name'>['name']
}

export type AkpLineListParams = {
  numbersOfLines?: Pick<AkpLinesType, 'numbersOfLines'>['numbersOfLines']
}

export type AkpPagingParams = PagingParams & {
  divisionId?: DivisionType['id']
  date?: string
  numberAkp?: AkpType['numberAkp']
  sort?: `numberAkp:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
}

export type AkpLinePagingParams = PagingParams & AkpLinePagingParams & {
  numbersOfLines?: AkpLinesType['numbersOfLines']
}

export type AkpExportParams = {
  numberAkp?: string
} & ArgsOptions

export interface AkpLinesType {
  id?: string
  // isAdd?: Boolean
  numbersOfLines?: any
  totalTree?: any
  totalBunches?: any
}

