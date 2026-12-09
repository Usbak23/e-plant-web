import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { DivisionType } from '@app/model/Division'
import { AkpType } from '@app/model/Akp'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { AkpType } from './Akp'
import { OrganizationType } from './Organization'
import { StatusType } from './RkhTakeCare'

export type subCalculationReference = 'Jumlah Karyawan' | 'Kilogram/HK'

export interface TaxationType {
  id: string
  numberTaxation?: string
  harvestChapel?: string
  sph?: number
  totalHectares?: number
  hectareRestOfToday?: number
  hectareRestOfTommorow?: number
  ripeFruit?: number
  bjr?: any
  kilogram?: any
  calculationReference?: subCalculationReference
  numberOfEmployees?: any
  kilogramPerHk?: any
  user?: User
  date?: string
  status?: StatusType
  haRealization?: number
  akp?: AkpType
  isDeleted?: boolean
  akpPercent?: number
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export interface TaxationDetailType {
  id?: string
  akp?: AkpType
  akpPercent?: number
  bjr?: number
  calculationReference?: string
  code?: string
  createdAt?: Date
  createdRkh?: Date
  date?: string
  deletedAt?: Date
  haRealization?: number
  harvestChapel?: string
  hectareRestOfToday?: number
  hectareRestOfTommorow?: number
  isHaveRkh?: boolean
  kilogram?: number
  kilogramPerHk?: any
  lastUpdatedRkh?: any
  numberOfEmployees?: any
  numberTaxation?: string
  ripeFruit?: number
  sph?: number
  status?: string
  totalHectares?: number
  updatedAt?: Date
  user?: User
}

export interface TaxationListType {
  id: AkpType['id']
  temp?: undefined
  isValidTaxation?: boolean
  numberAkp?: AkpType['numberAkp']
  harvestDate?: any
  akpPercent?: AkpType['akpPercent']
  totalTree?: AkpType['totalTree']
  totalBunches?: AkpType['totalBunches']
  totalBunches?: AkpType['']
  isHaveTaksasi?: boolean
  isAvaliableCreateTaxation?: boolean
  createdBy?: User
  haRealization?: number | null
  user?: User
  lastTaxation?: string
  block?: AkpType['block']
  akpLines?: AkpType['akpLines']
  taxation?: TaxationType
  sph?: number
}

export type TaxationFormData = {
  akpId?: AkpType['id']
  organization?: string
  division?: string
  harvestDate?: any
  blockId?: string
  harvestChapel?: string
  akpPercent: AkpType['akpPercent']
  sph?: number | null
  totalHectares?: number | null
  hectareRestOfToday?: any
  hectareRestOfTommorow?: number | null
  ripeFruit?: number | null
  bjr?: TaxationType['bjr']
  kilogram?: number | null
  dateTxt?: any
  date?: any
  haRealization?: number | null
  calculationReference?: string
  numberOfEmployees?: any | null
  kilogramPerHk?: any | null
}

export type TaxationPaging = Paging<TaxationType>

export type TaxationPagingParams = PagingParams & {
  numberTaxation?: TaxationType['numberTaxation']
  numberAkp?: AkpType['numberAkp']
  divisionId?: DivisionType['id']
  date?: string
  sort?: `isHaveTaksasi:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `createdTaxation:${'asc' | 'desc'}` | `lastUpdatedTaxation:${'asc' | 'desc'}`
}

export type TaxationListParams = {
  numberTaxation?: TaxationType['numberTaxation']
}

export type TaxationExportParams = {
  numberAkp?: string
} & ArgsOptions


export type TaxationRealizationThisDay = {
  date: string
  akpId: string
}

export type TaxationRealizationType = {
  date: string
  haRealization: number
}