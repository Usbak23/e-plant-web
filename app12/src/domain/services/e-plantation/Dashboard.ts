import {
  DashboardType, DashboardParams, BudgetingParams, BudgetingType, ReportUpahKaryawanType, DashboardProduksiOrganisasiParams, DashboardProduksiChartsParams, DashboardProduksiCharts,
} from '@app/model/Dashboard'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import omit from 'lodash/omit'
import * as querystring from 'querystring'
import BaseService from '@domain/services/Base.abstract'
import * as _ from 'lodash'

const DOMAIN = Config.ROOT_DOMAIN
export class Dashboard extends BaseService {
  refreshMaterializedViews = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/refresh-materialized-views/', {
      headers: args.options?.headers
    })
  }

  tableAKPReport = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/akp/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableAKPPlanning = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/akp/planning/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableAKPRealization = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/akp/realization/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableRKBTakeCare = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/rkb/web/takecare/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableRKBHarvest = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/rkb/harvest/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  // @ts-ignore
  tableBPBKS = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/bpbks/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableYield = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/yield/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableCostPanen = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/cost-panen/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableCostRawat = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/cost-rawat/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableProduction = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/total-production/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableBjrBlock = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/bjr/block/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  bjrDashboard = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/bjr/dashboard/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  akpDashboard = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/akp/dashboard/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  yieldDashboard = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/yield/dashboard/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  produksiDashboard = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/produksi/dashboard/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableEmployeeWages = (args: DashboardParams): StandardSuccessOrError<ReportUpahKaryawanType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/employee/wages/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableEmployeeWageDeduction = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/employee/wage-deduction/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  chartAKP = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/akp/chart/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  allChart = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/all/chart/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  dashboardProduksiOrganisasi = (args: DashboardProduksiOrganisasiParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/production-organization/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  dashboardProduksiCharts = (args: DashboardProduksiChartsParams): StandardSuccessOrError<DashboardProduksiCharts> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/production-organization/chart?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tabelRKBMaterial = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/rkb/material/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableRrp = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/rrp/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }


  tableCropbook = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/cropbook/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableRpma = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/rpma/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  gardenTonnage = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/garden-tonnage/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tonnagePKS = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/tonnage-pks/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  pma = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/pma/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableBpk = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/web/bpk/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableBpkDetail = (args: DashboardParams): StandardSuccessOrError<any> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/bpk/detail/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  tableBmp = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/bmp/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  budgetingPlan = (args: BudgetingParams): StandardSuccessOrError<BudgetingType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/budgeting/plan/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  budgetingRealization = (args: BudgetingParams): StandardSuccessOrError<BudgetingType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/budgeting/realization/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  budgetingVsRealization = (args: BudgetingParams): StandardSuccessOrError<any> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/budget-realization/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  getTableChapel = (args: DashboardParams): StandardSuccessOrError<DashboardType> => {
    const stringAble = omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/dashboard/chapel?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportTableChapel = (args: DashboardParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/dashboard/chapel/export', params, args.options?.headers)
  }

  exportEmployeeWages = (args: DashboardParams & {type?: 0 | 1 }): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/dashboard/employee/wages/export', params, args.options?.headers)
  }

  exportPlanXls = (args: DashboardParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/budgeting/plan/export', params, args.options?.headers)
  }

  exportRealizationXls = (args: DashboardParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/budgeting/realization/export', params, args.options?.headers)
  }
}