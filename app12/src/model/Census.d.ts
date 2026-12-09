import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { OrganizationType } from '@app/model/Organization'
import { DivisionType } from '@app/model/Division'
import { BlockType } from '@app/model/Block'
import { ArgsOptions } from '@app/model/ComponentProps'

export interface CensusMonth {
  id?: string
  month?: number | string
  percentage?: number | string
  scatter?: number | string
  bjr?: number | string
  yield?: number | string
  janjangPerMonth?: number | string
}

export interface CensusType {
  id: string
  dateCensus: Date,
  numberCensus?: string
  yearOfCensus?: string
  quarter?: number
  totalTree?: number
  totalTreeChecked?: number | string
  totalFruit?: number | string
  averageFruit?: number
  totalFruitOfBlock?: number
  bjr?: number | string
  totalTonnage?: number
  tonnagePerHectare?: number
  block?: BlockType
  censusMonths?: CensusMonth[]
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type CensusFormData = {
  blockId: BlockTypes['id']
  blockArea?: number
  yearOfCensus: CensusType['yearOfCensus']
  quarter: CensusType['quarter']
  totalTree: CensusType['totalTree']
  totalTreeChecked: CensusType['totalTreeChecked']
  totalFruit: CensusType['totalFruit']
  averageFruit: CensusType['averageFruit']
  totalFruitOfBlock: CensusType['totalFruitOfBlock']
  bjr: CensusType['bjr']
  totalTonnage: CensusType['totalTonnage']
  tonnagePerHectare: CensusType['tonnagePerHectare']
  censusMonth: CensusType['censusMonths']
  organizationId: OrganizationType['id']
  divisionId: DivisionType['id']
}

export type CensusPaging = Paging<CensusType>

export type CensusListParams = {
  numberCensus?: Pick<CensusType, 'name'>['name']
}

export type CensusPagingParams = PagingParams & CensusPagingParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `createdAt:${'asc' | 'dec'}`
  numberCensus?: CensusType['numberCensus']
  divisionId?: string
  year?: string
}

export type CensusExportParams = {
  numberCensus?: string
} & ArgsOptions