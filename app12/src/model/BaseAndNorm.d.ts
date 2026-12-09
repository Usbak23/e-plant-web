import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { OrganizationType } from './Organization'
import { SubActivityType } from './SubActivity'
import { RawMaterialType } from './RawMaterial'
import { MasterItemType } from './MasterItem'
import { GroupCostType } from './Master'
import { CategoryItemType } from './CategoryItem'
import { DivisionType } from './Division'

export interface NormDetailType {
  id?: string
  year?: number
  organization?: OrganizationType
  assumtionPrice?: number
  hkPerHaHarvest?: number
  harvestCost?: number
  monthlyWageType?:
    | 'Perhitungan Upah Bulanan 1'
    | 'Perhitungan Upah Bulanan 2'
    | string
  boronganWageType?:
    | 'Perhitungan Upah Borongan 1'
    | 'Perhitungan Upah Borongan 2'
    | string
}

export type NormFormData = {
  year?: NormDetailType['year']
  organizationId?: OrganizationType['id']
  assumtionPrice?: NormDetailType['assumtionPrice']
  hkPerHaHarvest?: NormDetailType['hkPerHaHarvest']
  harvestCost?: NormDetailType['harvestCost']
  monthlyWageType?: NormDetailType['monthlyWageType']
  boronganWageType?: NormDetailType['boronganWageType']
}

export interface NormSubActivityType {
  id?: string
  year?: number
  organization?: OrganizationType
  activity?: NormSubActivityDetailType[]
}

export interface NormSubActivityDetailType {
  id?: string
  subActivity?: SubActivityType
  subActivityId?: SubActivityType['id']
  qty?: number
  harvestCostEachHa?: number
  maintenanceCost?: number
  rotation?: number
}

export type NormSubActivityFormData = {
  year?: NormDetailType['year']
  organizationId?: OrganizationType['id']
  typeSubActivity?: string
  subActivityId?: SubActivityType['id']
  qty?: number
  harvestCostEachHa?: number
  maintenanceCost?: number
  rotation?: number
}

export interface NormMaterialType {
  id?: string
  year?: number
  organization?: OrganizationType
  material?: NormMaterialDetailType[]
}

export interface NormMaterialDetailType {
  id?: string
  category?: string
  rawMaterial?: RawMaterialType
  rawMaterialId?: RawMaterialType['id']
  uomId?: StandardType['id']
  qty?: number
  price?: number
  unit?: number
  itemMaster?: any
  maintenanceCost?: number
  unitPokok?: number
  rotation?: number
  subActivity?: SubActivityType
}

export type NormMaterialFormData = {
  year?: NormDetailType['year']
  organizationId?: OrganizationType['id']
  rawMaterialId?: RawMaterialType['id']
  uomId?: StandardType['id']
  qty?: number
  price?: number
  unit?: number
  unitPokok?: number
}

export interface NormItemType {
  id?: string
  year?: number
  organization?: OrganizationType
  item?: NormItemDetailType[]
}

export interface NormItemDetailType {
  id?: string
  itemMaster?: MasterItemType
  itemMasterId?: MasterItemType['id']
  qty?: number
  price?: number
}

export type NormItemFormData = {
  year?: NormDetailType['year']
  organizationId?: OrganizationType['id']
  itemMasterId?: MasterItemType['id']
  categoryItemId?: CategoryItemType['id']
  qty?: number
  price?: number
}

export interface BaseEmployeeWagesType {
  id?: string
  year?: number
  organization?: OrganizationType
  khl?: KHLKHTType[]
  kht?: KHLKHTType[]
  jobber?: JobberType
  dailyWages?: DailyType
}

// This type is subtype 3 version dailyBase
export interface DailyBaseYearPanen {
  id?: string
  division?: DivisionType
  divisionId?: DivisionType['id']
  plantingYear?: number | string
  areaHa?: number
  bunchBasisOne?: number
  kgBasisOne?: number
  bunchBasisTwo?: number
  kgBasisTwo?: number
  numberEggBasisTwo?: number
  perEggRpBasisTwo?: number
  wages?: number
  incentive?: number
  bjr?: number
  // rpTandan?: number
  bjrkgBasisOne?: number
  bjrkgBasisTwo?: number
}

// This type is subtype of DailyBaseMonthPanen 3 version development
export interface DailyBaseMonthPanen {
  divisionId?: DivisionType['id']
  month?: number
  plantingYear?: number
  areaHa?: number
  bunchBasisOne?: number
  kgBasisOne?: number
  bunchBasisTwo?: number
  kgBasisTwo?: number
  eggBasisTwo?: number
  wages?: number
  incentive?: number
  bjr?: number
}

// This type of boronganBasePanen 3 development versions
export interface BoronganBasePanen {
  plantingYear?: number
  plantingYearEnd?: number
  rpKg?: number
  typeBjr?: number
  minHk?: number
  incentiveHk?: number
  naturaKg?: number
}

export type DailyeBaseRawat = {
  wages?: number
}

export interface BorongBaseRawat {
  id?: string
  idLocal?: string
  subActivityId?: SubActivityType['id']
  subActivity?: any
  uomId?: StandardType['id']
  uom?: any
  maintenanceCost?: number
}

// This type is 3 version
export interface BaseEmployeeWagesFormCreateThirdVersionType {
  year?: number | string
  organizationId?: OrganizationType['id']
  isPanen?: boolean
  dailyBaseYearPanen?: DailyBaseYearPanen[]
  dailyBaseMonthPanen?: DailyBaseMonthPanen[]
  boronganBasePanen?: BoronganBasePanen[]
  dailyBaseRawat?: DailyeBaseRawat[]
  boronganBaseRawat?: BorongBaseRawat[]
}

export interface DailyBaseYearPanenDetailType {
  id?: string
  idLocal?: string
  deletedAt?: boolean
  division?: DivisionType | any
  plantingYear?: string | any
  areaHa?: number
  bunchBasisOne?: number
  kgBasisOne?: number
  bunchBasisTwo?: number
  kgBasisTwo?: number
  numberEggBasisTwo?: number
  perEggRpBasisTwo?: number
  wages?: number
  incentive?: number
  bjr?: number
  bjrkgBasisOne?: number
  bjrkgBasisTwo?: number
}

export interface DailyBaseMonthPanenDetailType {
  id?: string
  idLocal?: string
  deletedAt?: boolean
  division?: DivisionType
  month?: number | string
  plantingYear?: string
  areaHa?: number
  bunchBasisOne?: number
  kgBasisOne?: number
  bunchBasisTwo?: number
  kgBasisTwo?: number
  eggBasisTwo?: number
  wages?: number
  incentive?: number
  bjr?: number
  bjrkgBasisOne?: number
  bjrkgBasisTwo?: number
}

export interface BoronganBasePanenDetailType {
  id?: string
  idLocal?: string
  deletedAt?: boolean
  plantingYear?: any
  plantingYearEnd?: any
  rpKg?: number
  typeBjr?: number
  minHk?: number
  incentiveHk?: number
  naturaKg?: number
  bjr?: number
}
export interface PanenBaseEmployeeWagesType {
  dailyBaseYearPanen: DailyBaseYearPanenDetailType[] | []
  dailyBaseMonthPanen: DailyBaseMonthPanenDetailType[]
  boronganBasePanen?: BoronganBasePanenDetailType[]
}

export interface DailyBaseRawatDetailType {
  id?: string | undefined
  idLocal?: string
  wages?: number
}

export interface BoronganBaseRawatDetailType {
  id?: string
  idLocal?: string
  uomId?: string
  uom?: StandardType
  subActivityId?: string
  subActivity?: SubActivityType
  maintenanceCost?: number
  deletedAt?: boolean
}
export interface RawatBaseEmployeeWagesType {
  dailyBaseRawat?: DailyBaseRawatDetailType[]
  boronganBaseRawat?: BoronganBaseRawatDetailType[]
}
export interface BaseEmployeeWagesThirdVersionDetailType {
  id: string
  year?: number
  organization?: OrganizationType
  panen?: PanenBaseEmployeeWagesType
  rawat?: RawatBaseEmployeeWagesType
}

export interface KHLKHTDetailType {
  groupCost?: KHLKHTType
  premiBaseKg?: number
  premiBaseJanjang?: number
  premiGetBaseRp?: number
  premiMoreBaseRp?: number
  premiPickLoose?: number
  // wages?: number
  wages?: number
  wageJanjang?: number
  dailyWages?: DailyType
  jobber?: JobberType
}

export interface KHLKHTType {
  wagesDaily?: number
  id?: string
  groupCost?: any
  premiBaseJanjang?: number
  premiBaseKg?: number
  premiGetBaseRp?: number
  premiMoreBaseRp?: number
  premiPickLoose?: number
  group?: string
  start?: string
  symbol?: string
  end?: string
  groupCostName?: string
  groupCostRange?: string
  groupCostId?: GroupCostType['id']
  wageJanjang?: number
  wages?: number
  value?: number
  index?: number
}

// export interface GroupCostType

export type KHLKHTFormData = KHLKHTType

export interface JobberType {
  wages?: number
  wageJanjang?: number
}

export interface DailyType {
  wages?: number
}

export type BaseEmployeeWagesFormData = {
  year?: BaseEmployeeWagesType['year']
  organizationId?: OrganizationType['id']
  khl?: KHLKHTType[]
  kht?: KHLKHTType[]
  jobber?: JobberType
  dailyWages?: DailyType
}

export interface BaseEmployeeWagesDeductionType {
  id?: string
  year?: number
  organization?: OrganizationType
  khl?: KHLKHTJobberDeductionType
  kht?: KHLKHTJobberDeductionType
  jobber?: KHLKHTJobberDeductionType
}

export interface KHLKHTJobberDeductionType {
  ripeFruitNotHarvested?: number
  looseOnThePlate?: number
  brokenMidrib?: number
  sunFruit?: number
  looseOnTph?: number
  midribOnThePlate?: number
  rawFruit?: number
  overRipeFruit?: number
  looseFruitNotTaken?: number
  rottenFruit?: number
  longHandle?: number
}

export type BaseEmployeeWagesDeductionFormData = {
  year?: BaseEmployeeWagesType['year']
  organizationId?: OrganizationType['id']
  khl?: KHLKHTJobberDeductionType
  kht?: KHLKHTJobberDeductionType
  jobber?: KHLKHTJobberDeductionType
}

export type BaseAndNormParams = {
  organizationId?: OrganizationType['id']
  year?: NormDetailType['year']
}

export type NormContextParams = {
  typeSubActivity?: string
  search?: string
  categoryItem?: string
  typeMaterial?: string
}

export type WagesContextParams = {
  khl?: KHLKHTFormData[]
  kht?: KHLKHTFormData[]
  jobber?: JobberType
  dailyWages?: DailyType
  value?: number
  index?: number
}

export type WagesV3ContextParams = {
  isPanen?: boolean
  value?: number
  index?: number
  panen: PanenBaseEmployeeWagesType
  editPanen?: []
  rawat: RawatBaseEmployeeWagesType
}

export type WageDeductionContextParams = {
  khl?: KHLKHTJobberDeductionType
  kht?: KHLKHTJobberDeductionType
  jobber?: KHLKHTJobberDeductionType
}

export type TransportationType = 'Angkutan Dalam' | 'Borongan'

export type BaseTransportaionFormData = {
  year?: number
  organizationId?: string
  type?: number
  typeSubActivity?: string
  subActivityId?: string
  wages?: number
  allowance?: number
  premi?: number
  rupiahPerKg?: number
}

export type AngkutanDalamType = {
  wages?: number
  allowance?: number
  premi?: number
}

export type AngkutanLuarType = {
  rupiahPerKg?: number
}

export type BaseTransportTationContextParams = {
  year?: number
  organizationId?: string
  search?: string
  typeId?: number
  typeName?: string
}

export type BaseTransportaionDetail = {
  id?: string
  type?: number
  wages?: number
  allowance?: number
  premi?: number
  rupiahPerKg?: number
  subActivity?: SubActivityType
}

export interface BaseTransportationList {
  id: string
  year?: string
  organization?: OrganizationType
  transportation?: BaseTransportaionDetail[]
}

export type BaseTransportationType = BaseTransportaionDetail & {
  year?: number
  organizationId?: string
}

export type BaseTransportaionDetailParams = {
  year: number
  organizationId?: string
}
