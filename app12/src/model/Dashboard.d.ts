import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { User } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { string } from 'yup/lib/locale'

export interface DashboardType {
  iframe?: string
}

export interface DashboardProduksiCharts {
  title: string
  slug: string
  data: {
    iframe: string
  }
}


export interface ReportUpahKaryawanType {
  daily: {
    costPanen: [
      {
        employeeName: string
        plantingYear: number
        areaHa: number
        bunchKg: number
        costBaseOne: number
        costBaseTwo: number
        egg: number
        eat: number
        totalHarvestWage: number
        totalPieces: number
        totalWage: number
      }
    ],
    costRawat: [
      {
        employeeName: string
        numberWorkingDay: number
        totalMaintenanceFee: number
      }
    ],
    totalCost: {
      costPanen: number
      costRawat: number
      totalCost: number
    }
  },
  borongan: {
    costPanen: [
      {
        employeeName: string
        plantingYear: number
        workingDay: number
        bunchKg: number
        boronganWage: number
        incentiveHk: number
        natureKg: number
        totalWage: number
      }
    ],
    costRawat: [
      {
        employeeName: string
        subActivityName: string
        unit: string
        workResult: number
        totalMaintenanceFee: number
      }
    ],
    totalCost: {
      costPanen: number
      costRawat: number
      totalCost: number
      natura: number
    }
  }
}

export interface DashboardAllType {
  label?: string
  slug?: string
  data?: DashboardType
}

export type DashboardProduksiOrganisasiParams = {
  year?: string
  month?: string
  divisionId?: string
} & ArgsOptions

export type DashboardProduksiChartsParams = {
  organization?: string
  year?: string
  month?: string
} & ArgsOptions


export type DashboardParams = {
  organizationId?: string
  divisionId?: string
  blockId?: string
  subActivityId?: string
  subActivityIdBudgeting?: string
  restanParamsDate?: string
  materialId?: string
  date?: string
  year?: string
  month?: string
  userId?: string
  userid?: string
  search?: string
} & ArgsOptions

export type DashboardChapelParams = {
  organizationId: string
  divisionId: string
  date: string
} & ArgsOptions

export interface MonthBudgetingType {
  january?: number
  february?: number
  march?: number
  april?: number
  mey?: number
  june?: number
  july?: number
  august?: number
  september?: number
  october?: number
  november?: number
  december?: number
}


export interface DetailBudgetingType {
  description?: string
  dataMonth?: MonthBudgetingType
}

export interface ListMonthBudgetingType {
  data?: DetailBudgetingType
}

export interface TotalBudgetingType {
  totalProduction?: number
  totalHarvestCost?: number
  totalTakeCareCost?: number
  totalTransportCost?: number
  totalMaintenanceCost?: number
  totalMaterialCost?: number
}

export interface BudgetingType {
  totalProduction?: ListMonthBudgetingType
  harvestCost?: ListMonthBudgetingType
  takeCareCost?: ListMonthBudgetingType
  transportCost?: ListMonthBudgetingType
  maintenanceCost?: ListMonthBudgetingType
  materialCost?: ListMonthBudgetingType
  totalCost?: TotalBudgetingType
}

export interface BudgetingVsRealizationType {
  panen?: PanenBudgetingType[]
}

export type PanenBudgetingType = {
  division?: string

}

export type BudgetingParams = {
  organizationId?: string
  year?: string
  divisionId?: string
  subActivityId?: string,
  search?: string,
} & ArgsOptions

