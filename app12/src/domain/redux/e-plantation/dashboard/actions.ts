import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { BudgetingType, DashboardAllType, DashboardParams, DashboardProduksiOrganisasiParams, DashboardType } from '@app/model/Dashboard'
import {
  GET_DASHBOARD_AKP_CHART,
  GET_DASHBOARD_AKP_TABLE_PLANNING,
  GET_DASHBOARD_AKP_TABLE_REALIZATION,
  GET_DASHBOARD_ALL_CHART,
  GET_DASHBOARD_REFRESH,
  GET_DASHBOARD_RKB_TABLE_HARVEST,
  GET_DASHBOARD_RKB_TABLE_TAKECARE,
  GET_DASHBOARD_TABLE_BJR_BLOCK,
  GET_BJR_DASHBOARD,
  GET_AKP_DASHBOARD,
  GET_YIELD_DASHBOARD,
  GET_PRODUKSI_DASHBOARD,
  GET_DASHBOARD_TABLE_BPBKS,
  GET_DASHBOARD_TABLE_EMPLOYEE_WAGES,
  GET_DASHBOARD_TABLE_EMPLOYEE_WAGE_DEDUCTION,
  GET_DASHBOARD_TABLE_YIELD,
  GET_DASHBOARD_REPORT_GARDEN_TONNAGE,
  GET_DASHBOARD_REPORT_PMA,
  GET_DASHBOARD_RKB_MATERIAL,
  GET_DASHBOARD_REPORT_TONNAGE_PKS,
  GET_DASHBOARD_TABLE_REPORT_PMA,
  GET_DASHBOARD_TABLE_RRP,
  GET_DASHBOARD_TABLE_CROPBOOK,
  GET_DASHBOARD_AKP_TABLE_REPORT,
  GET_DASHBOARD_TABLE_BPK,
  GET_DASHBOARD_TABLE_BPK_DETAIL,
  GET_DASHBOARD_TABLE_BMP,
  GET_DASHBOARD_TABLE_CHAPEL,
  GET_BUDGETING_PLAN,
  GET_BUDGETING_REALIZATION,
  EXPORT_BUDGETING_PLAN_REQUEST,
  EXPORT_BUDGETING_PLAN_STATE,
  EXPORT_BUDGETING_REALIZATION_REQUEST,
  EXPORT_BUDGETING_REALIZATION_STATE,
  EXPORT_DASHBOARD_TABLE_CHAPEL_REQUEST,
  EXPORT_DASHBOARD_TABLE_CHAPEL_STATE,
  GET_DASHBOARD_TABLE_COST_HARVEST_PER_KG,
  GET_DASHBOARD_TABLE_COST_RAWAT,
  GET_DASHBOARD_TOTAL_PRODUKSI,
  GET_BUDGETING_VS_REALIZATION,
  GET_DASHBOARD_PRODUKSI,
  GET_DASHBOARD_PRODUKSI_CHARTS,
  EXPORT_DASHBOARD_EMPLOYEE_WAGES
} from '@domain/redux/e-plantation/dashboard/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const getDasboardRefresh = actionThunk<ReturnType<System['ePlantation']['dashboard']['refreshMaterializedViews']>, DashboardParams>(GET_DASHBOARD_REFRESH, {
  requestFn: System.instance.ePlantation.dashboard.refreshMaterializedViews
})

export const getDasboardAKPChart = actionThunk<ReturnType<System['ePlantation']['dashboard']['chartAKP']>, DashboardParams>(GET_DASHBOARD_AKP_CHART, {
  requestFn: System.instance.ePlantation.dashboard.chartAKP
})

export const getDasboardAKPTableReport = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableAKPReport']>, DashboardParams>(GET_DASHBOARD_AKP_TABLE_REPORT, {
  requestFn: System.instance.ePlantation.dashboard.tableAKPReport
})

export const getDasboardAKPTablePlanning = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableAKPPlanning']>, DashboardParams>(GET_DASHBOARD_AKP_TABLE_PLANNING, {
  requestFn: System.instance.ePlantation.dashboard.tableAKPPlanning
})

export const getDasboardRKBTableTakecare = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableRKBTakeCare']>, DashboardParams>(GET_DASHBOARD_RKB_TABLE_TAKECARE, {
  requestFn: System.instance.ePlantation.dashboard.tableRKBTakeCare
})

export const getDasboardRKBTableHarvest = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableRKBHarvest']>, DashboardParams>(GET_DASHBOARD_RKB_TABLE_HARVEST, {
  requestFn: System.instance.ePlantation.dashboard.tableRKBHarvest
})

export const getDasboardBPBKSTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableBPBKS']>, DashboardParams>(GET_DASHBOARD_TABLE_BPBKS, {
  requestFn: System.instance.ePlantation.dashboard.tableBPBKS
})

export const getDasboardYieldTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableYield']>, DashboardParams>(GET_DASHBOARD_TABLE_YIELD, {
  requestFn: System.instance.ePlantation.dashboard.tableYield
})

export const getDashboardCostHarvestperKgTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableCostPanen']>, DashboardParams>(GET_DASHBOARD_TABLE_COST_HARVEST_PER_KG, {
  requestFn: System.instance.ePlantation.dashboard.tableCostPanen
})

export const getDashboardCostrRawatTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableCostRawat']>, DashboardParams>(GET_DASHBOARD_TABLE_COST_RAWAT, {
  requestFn: System.instance.ePlantation.dashboard.tableCostRawat
})

export const getDashboardTotalProductionTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableProduction']>, DashboardParams>(GET_DASHBOARD_TOTAL_PRODUKSI, {
  requestFn: System.instance.ePlantation.dashboard.tableProduction
})

export const getDasboardBjrBlockTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableBjrBlock']>, DashboardParams>(GET_DASHBOARD_TABLE_BJR_BLOCK, {
  requestFn: System.instance.ePlantation.dashboard.tableBjrBlock
})

export const getBjrDashboard = actionThunk<ReturnType<System['ePlantation']['dashboard']['bjrDashboard']>, DashboardParams>(GET_BJR_DASHBOARD, {
  requestFn: System.instance.ePlantation.dashboard.bjrDashboard
})

export const getAkpDashboard = actionThunk<ReturnType<System['ePlantation']['dashboard']['akpDashboard']>, DashboardParams>(GET_AKP_DASHBOARD, {
  requestFn: System.instance.ePlantation.dashboard.akpDashboard
})

export const getYieldDashboard = actionThunk<ReturnType<System['ePlantation']['dashboard']['yieldDashboard']>, DashboardParams>(GET_YIELD_DASHBOARD, {
  requestFn: System.instance.ePlantation.dashboard.yieldDashboard
})

export const getProduksiDashboard = actionThunk<ReturnType<System['ePlantation']['dashboard']['produksiDashboard']>, DashboardParams>(GET_PRODUKSI_DASHBOARD, {
  requestFn: System.instance.ePlantation.dashboard.produksiDashboard
})

export const getDasboardEmployeeWagesTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableEmployeeWages']>, DashboardParams>(GET_DASHBOARD_TABLE_EMPLOYEE_WAGES, {
  requestFn: System.instance.ePlantation.dashboard.tableEmployeeWages
})

export const getDasboardEmployeeWageDeductionTable = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableEmployeeWageDeduction']>, DashboardParams>(GET_DASHBOARD_TABLE_EMPLOYEE_WAGE_DEDUCTION, {
  requestFn: System.instance.ePlantation.dashboard.tableEmployeeWageDeduction
})

export const getDasboardAKPTableRealization = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableAKPRealization']>, DashboardParams>(GET_DASHBOARD_AKP_TABLE_REALIZATION, {
  requestFn: System.instance.ePlantation.dashboard.tableAKPRealization
})

export const getDasboardAllChart = actionThunk<ReturnType<System['ePlantation']['dashboard']['allChart']>, DashboardParams>(GET_DASHBOARD_ALL_CHART, {
  requestFn: System.instance.ePlantation.dashboard.allChart
})

export const getDashboardProduksiOrganisasi = actionThunk<ReturnType<System['ePlantation']['dashboard']['dashboardProduksiOrganisasi']>, DashboardProduksiOrganisasiParams>(GET_DASHBOARD_PRODUKSI, {
  requestFn: System.instance.ePlantation.dashboard.dashboardProduksiOrganisasi
})

export const getDashboardProduksiCharts = actionThunk<ReturnType<System['ePlantation']['dashboard']['dashboardProduksiCharts']>, DashboardProduksiOrganisasiParams>(GET_DASHBOARD_PRODUKSI_CHARTS, {
  requestFn: System.instance.ePlantation.dashboard.dashboardProduksiCharts
})

export const getDasboardRpma = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableRpma']>, DashboardParams>(GET_DASHBOARD_TABLE_REPORT_PMA, {
  requestFn: System.instance.ePlantation.dashboard.tableRpma
})

export const getDasboardRrp = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableRrp']>, DashboardParams>(GET_DASHBOARD_TABLE_RRP, {
  requestFn: System.instance.ePlantation.dashboard.tableRrp
})

export const getDasboardBpk = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableBpk']>, DashboardParams>(GET_DASHBOARD_TABLE_BPK, {
  requestFn: System.instance.ePlantation.dashboard.tableBpk
})

export const getDasboardBmp = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableBmp']>, DashboardParams>(GET_DASHBOARD_TABLE_BMP, {
  requestFn: System.instance.ePlantation.dashboard.tableBmp
})

export const getDasboardBpkDetail = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableBpkDetail']>, DashboardParams>(GET_DASHBOARD_TABLE_BPK_DETAIL, {
  requestFn: System.instance.ePlantation.dashboard.tableBpkDetail
})

export const getDasboardCropbook = actionThunk<ReturnType<System['ePlantation']['dashboard']['tableCropbook']>, DashboardParams>(GET_DASHBOARD_TABLE_CROPBOOK, {
  requestFn: System.instance.ePlantation.dashboard.tableCropbook
})

export const getDasboardRKBMaterial = actionThunk<ReturnType<System['ePlantation']['dashboard']['tabelRKBMaterial']>, DashboardParams>(GET_DASHBOARD_RKB_MATERIAL, {
  requestFn: System.instance.ePlantation.dashboard.tabelRKBMaterial
})

export const getGardenTonnageReport = actionThunk<ReturnType<System['ePlantation']['dashboard']['gardenTonnage']>, DashboardType>(GET_DASHBOARD_REPORT_GARDEN_TONNAGE, {
  requestFn: System.instance.ePlantation.dashboard.gardenTonnage
})

export const getTonnagePKS = actionThunk<ReturnType<System['ePlantation']['dashboard']['tonnagePKS']>, DashboardType>(GET_DASHBOARD_REPORT_TONNAGE_PKS, {
  requestFn: System.instance.ePlantation.dashboard.tonnagePKS
})

export const getPMA = actionThunk<ReturnType<System['ePlantation']['dashboard']['pma']>, DashboardType>(GET_DASHBOARD_REPORT_PMA, {
  requestFn: System.instance.ePlantation.dashboard.pma
})

export const getTableChapel = actionThunk<ReturnType<System['ePlantation']['dashboard']['getTableChapel']>, DashboardType>(GET_DASHBOARD_TABLE_CHAPEL, {
  requestFn: System.instance.ePlantation.dashboard.getTableChapel
})
export const getBudgetingPlan = actionThunk<ReturnType<System['ePlantation']['dashboard']['budgetingPlan']>, BudgetingType>(GET_BUDGETING_PLAN, {
  requestFn: System.instance.ePlantation.dashboard.budgetingPlan
})

export const getBudgetingRealization = actionThunk<ReturnType<System['ePlantation']['dashboard']['budgetingRealization']>, BudgetingType>(GET_BUDGETING_REALIZATION, {
  requestFn: System.instance.ePlantation.dashboard.budgetingRealization
})

export const getBudgetingVsRealization = actionThunk<ReturnType<System['ePlantation']['dashboard']['budgetingVsRealization']>, any>(GET_BUDGETING_VS_REALIZATION, {
  requestFn: System.instance.ePlantation.dashboard.budgetingVsRealization
})

export const exportBudgetingPlan = actionThunk<ReturnType<System['ePlantation']['dashboard']['exportPlanXls']>, DashboardType>(EXPORT_BUDGETING_PLAN_REQUEST, {
  requestFn: System.instance.ePlantation.dashboard.exportPlanXls
})

export const clearStateExportBudgetingPlan = createAction(EXPORT_BUDGETING_PLAN_STATE)

export const exportBudgetingRealization = actionThunk<ReturnType<System['ePlantation']['dashboard']['exportRealizationXls']>, DashboardType>(EXPORT_BUDGETING_REALIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.dashboard.exportRealizationXls
})

export const clearStateExportBudgetingRealization = createAction(EXPORT_BUDGETING_REALIZATION_STATE)

export const exportChapel = actionThunk<ReturnType<System['ePlantation']['dashboard']['exportTableChapel']>, DashboardType>(EXPORT_DASHBOARD_TABLE_CHAPEL_REQUEST, {
  requestFn: System.instance.ePlantation.dashboard.exportTableChapel
})

export const exportEmployeeWages = actionThunk<ReturnType<System['ePlantation']['dashboard']['exportEmployeeWages']>, DashboardType>(EXPORT_DASHBOARD_EMPLOYEE_WAGES, {
  requestFn: System.instance.ePlantation.dashboard.exportEmployeeWages
})

export const clearStateExportChapel = createAction(EXPORT_DASHBOARD_TABLE_CHAPEL_STATE)