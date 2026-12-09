import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { Draft, createSlice } from '@reduxjs/toolkit'
import {
  getDasboardAKPChart,
  getDasboardAKPTablePlanning,
  getDasboardAKPTableRealization,
  getDasboardAllChart,
  getDasboardBjrBlockTable,
  getBjrDashboard,
  getAkpDashboard,
  getYieldDashboard,
  getProduksiDashboard,
  getDasboardBPBKSTable,
  getDasboardEmployeeWageDeductionTable,
  getDasboardEmployeeWagesTable,
  getDasboardRefresh,
  getDasboardRKBTableHarvest,
  getDasboardRKBTableTakecare,
  getDasboardYieldTable,
  getDasboardRpma,
  getDasboardRrp,
  getDasboardCropbook,
  getDasboardRKBMaterial,
  getDasboardAKPTableReport,
  getPMA,
  getTonnagePKS,
  getGardenTonnageReport,
  getDasboardBpk,
  getDasboardBmp,
  getDasboardBpkDetail,
  getTableChapel,
  getBudgetingPlan,
  getBudgetingRealization,
  exportBudgetingPlan,
  exportBudgetingRealization,
  clearStateExportBudgetingPlan,
  clearStateExportBudgetingRealization,
  exportChapel,
  clearStateExportChapel,
  getDashboardCostHarvestperKgTable,
  getDashboardCostrRawatTable,
  getDashboardTotalProductionTable,
  getBudgetingVsRealization,
  getDashboardProduksiOrganisasi,
  getDashboardProduksiCharts
} from './actions'
import { createResetState } from '@domain/redux/utils/action'


export const initialState = {
  refreshChart: makeResponse<any, ErrorType>(),
  akpChart: makeResponse<any, HTTPErrorType>(),
  allChart: makeResponse<any, HTTPErrorType>(),
  dashboardProduksiOrganisasi: makeResponse<any, HTTPErrorType>(),
  dashboardProduksiCharts: makeResponse<any, HTTPErrorType>(),
  akpTableReport: makeResponse<any, HTTPErrorType>(),
  akpTablePlanning: makeResponse<any, HTTPErrorType>(),
  akpTableRealization: makeResponse<any, HTTPErrorType>(),
  rkbTableTakecare: makeResponse<any, HTTPErrorType>(),
  rkbTableHarvest: makeResponse<any, HTTPErrorType>(),
  bpbksTable: makeResponse<any, HTTPErrorType>(),
  yieldTable: makeResponse<any, HTTPErrorType>(),
  costHarvestTable: makeResponse<any, HTTPErrorType>(),
  costRawatTable: makeResponse<any, HTTPErrorType>(),
  totalProductionTable: makeResponse<any, HTTPErrorType>(),
  bjrBlockTable: makeResponse<any, HTTPErrorType>(),
  bjrDashboard: makeResponse<any, HTTPErrorType>(),
  akpDashboard: makeResponse<any, HTTPErrorType>(),
  yieldDashboard: makeResponse<any, HTTPErrorType>(),
  produksiDashboard: makeResponse<any, HTTPErrorType>(),
  employeeWagesTable: makeResponse<any, HTTPErrorType>(),
  employeeWageDeductionTable: makeResponse<any, HTTPErrorType>(),
  rkbTableMaterial: makeResponse<any, HTTPErrorType>(),
  rrpTable: makeResponse<any, HTTPErrorType>(),
  bpkTable: makeResponse<any, HTTPErrorType>(),
  bmpTable: makeResponse<any, HTTPErrorType>(),
  bpkTableDetail: makeResponse<any, HTTPErrorType>(),
  cropbookTable: makeResponse<any, HTTPErrorType>(),
  rpmaTable: makeResponse<any, HTTPErrorType>(),
  tonnageGarden: makeResponse<any, HTTPErrorType>(),
  pksTonnage: makeResponse<any, HTTPErrorType>(),
  pmaTable: makeResponse<any, HTTPErrorType>(),
  chapelTable: makeResponse<any, HTTPErrorType>(),
  getBudgetingPlan: makeResponse<any, HTTPErrorType>(),
  getBudgetingRealization: makeResponse<any, HTTPErrorType>(),
  getBudgetingVsRealization: makeResponse<any, HTTPErrorType>(),
  exportPlanStatus: makeResponse<any, HTTPErrorType>(),
  exportRealizationStatus: makeResponse<any, HTTPErrorType>(),
  exportChapelStatus: makeResponse<any, HTTPErrorType>(),
}

export type CostState = typeof initialState

export const dashboardSlice = createSlice({
  name: 'dashboardSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // GET REFRESH CHART
      .addCase(getDasboardRefresh.pending, createPending('refreshChart'))
      .addCase(getDasboardRefresh.fulfilled, createFulfilled('refreshChart'))
      .addCase(getDasboardRefresh.rejected, createRejected('refreshChart'))
      // GET AKP CHART
      .addCase(getDasboardAKPChart.pending, createPending('akpChart'))
      .addCase(getDasboardAKPChart.fulfilled, createFulfilled('akpChart'))
      .addCase(getDasboardAKPChart.rejected, createRejected('akpChart'))
      // GET ALL CHART
      .addCase(getDasboardAllChart.pending, createPending('allChart'))
      // .addCase(getDasboardAllChart.fulfilled, createFulfilled('allChart'))
      .addCase(getDasboardAllChart.fulfilled, <MyState, MyAction>(state: Draft<MyState>, action: MyAction) => {
        // @ts-ignore
        const resp = action.payload?.data?.response || []
        let altered = [
          {
            ...searchInArray('total-produksi', resp),
            position: 'full'
          },
          {
            ...searchInArray('yield', resp),
            position: 'full'
          },
          {
            ...searchInArray('akp', resp),
            position: 'full'
          },
          {
            ...searchInArray('bjr', resp),
            position: 'full'
          },
          {
            ...searchInArray('refraksi-pks', resp),
            position: 'full'
          },
          {
            ...searchInArray('total-restan', resp),
            position: 'full'
          },
          {
            label: 'Produksi Per Mandor X Produksi Per Pemanen',
            slug: 'produksi-per-mandor---produksi-per-pemanen',
            arr: []
          },
          {
            ...searchInArray('hasil-perawatan', resp),
            position: 'full'
          },
          {
            ...searchInArray('pmb-organization', resp),
            position: 'full'
          },
          {
            ...searchInArray('pmb-division', resp),
            position: 'full'
          },
          {
            ...searchInArray('pmb', resp),
            position: 'full'
          },
          {
            ...searchInArray('kualitas-buah-per-blok', resp),
            position: 'full'
          },
          {
            label: 'Biaya Rawat X Biaya Panen',
            slug: 'biaya-rawat-ha---biaya-panen-kg',
            arr: []
          },
          {
            ...searchInArray('budgeting', resp),
            position: 'full'
          }
        ]
        altered = altered.filter((f: any) => {
          return Object.keys(f).length > 2
        })

        resp.map((iframe: any) => {
          if (iframe.slug == 'produksi-per-mandor' || iframe.slug == 'produksi-per-pemanen') {
            const alt = altered.findIndex((iframe) => iframe.slug == 'produksi-per-mandor---produksi-per-pemanen')
            if (alt != -1) {
              //@ts-ignore
              altered[alt].arr.push(iframe)
            }
          } else if (iframe.slug == 'biaya-panen-kg' || iframe.slug == 'biaya-rawat-ha') {
            const alt = altered.findIndex((iframe) => iframe.slug == 'biaya-rawat-ha---biaya-panen-kg')
            if (alt != -1) {
              //@ts-ignore
              altered[alt].arr.push(iframe)
            }
          }
        })

        // @ts-ignore
        state['allChart'].data = altered
        // @ts-ignore
        state['allChart'].loading = false
        // @ts-ignore
        state['allChart'].error = null
      })
      .addCase(getDasboardAllChart.rejected, createRejected('allChart'))
      // GET DASHBOARD PRODUKSI ORGANISASI
      .addCase(getDashboardProduksiOrganisasi.pending, createPending('dashboardProduksiOrganisasi'))
      .addCase(getDashboardProduksiOrganisasi.fulfilled, createFulfilled('dashboardProduksiOrganisasi'))
      .addCase(getDashboardProduksiOrganisasi.rejected, createRejected('dashboardProduksiOrganisasi'))

      // GET DASHBOARD PRODUKSI CHARTS (DITAMPILKAN DI HALAMAN DASBOR->PER ORGANISASI)
      .addCase(getDashboardProduksiCharts.pending, createPending('dashboardProduksiCharts'))
      .addCase(getDashboardProduksiCharts.fulfilled, createFulfilled('dashboardProduksiCharts'))
      .addCase(getDashboardProduksiCharts.rejected, createRejected('dashboardProduksiCharts'))

      // GET AKP PLANNING TABLE
      .addCase(getDasboardAKPTablePlanning.pending, createPending('akpTablePlanning'))
      .addCase(getDasboardAKPTablePlanning.fulfilled, createFulfilled('akpTablePlanning'))
      .addCase(getDasboardAKPTablePlanning.rejected, createRejected('akpTablePlanning'))
      // GET AKP REPORT TABLE
      .addCase(getDasboardAKPTableReport.pending, createPending('akpTableReport'))
      .addCase(getDasboardAKPTableReport.fulfilled, createFulfilled('akpTableReport'))
      .addCase(getDasboardAKPTableReport.rejected, createRejected('akpTableReport'))
      // GET AKP REALIZATION TABLE
      .addCase(getDasboardAKPTableRealization.pending, createPending('akpTableRealization'))
      .addCase(getDasboardAKPTableRealization.fulfilled, createFulfilled('akpTableRealization'))
      .addCase(getDasboardAKPTableRealization.rejected, createRejected('akpTableRealization'))
      // GET RKB TABLE TAKECARE
      .addCase(getDasboardRKBTableTakecare.pending, createPending('rkbTableTakecare'))
      .addCase(getDasboardRKBTableTakecare.fulfilled, createFulfilled('rkbTableTakecare'))
      .addCase(getDasboardRKBTableTakecare.rejected, createRejected('rkbTableTakecare'))
      // GET RKB TABLE HARVEST
      .addCase(getDasboardRKBTableHarvest.pending, createPending('rkbTableHarvest'))
      .addCase(getDasboardRKBTableHarvest.fulfilled, createFulfilled('rkbTableHarvest'))
      .addCase(getDasboardRKBTableHarvest.rejected, createRejected('rkbTableHarvest'))
      // GET BPBKS
      .addCase(getDasboardBPBKSTable.pending, createPending('bpbksTable'))
      .addCase(getDasboardBPBKSTable.fulfilled, createFulfilled('bpbksTable'))
      .addCase(getDasboardBPBKSTable.rejected, createRejected('bpbksTable'))
      // GET YIELD
      .addCase(getDasboardYieldTable.pending, createPending('yieldTable'))
      .addCase(getDasboardYieldTable.fulfilled, createFulfilled('yieldTable'))
      .addCase(getDasboardYieldTable.rejected, createRejected('yieldTable'))
      // GET COST HARVEST 
      .addCase(getDashboardCostHarvestperKgTable.pending, createPending('costHarvestTable'))
      .addCase(getDashboardCostHarvestperKgTable.fulfilled, createFulfilled('costHarvestTable'))
      .addCase(getDashboardCostHarvestperKgTable.rejected, createRejected('costHarvestTable'))
      // GET COST RAWAT
      .addCase(getDashboardCostrRawatTable.pending, createPending('costRawatTable'))
      .addCase(getDashboardCostrRawatTable.fulfilled, createFulfilled('costRawatTable'))
      .addCase(getDashboardCostrRawatTable.rejected, createRejected('costRawatTable'))
      // totalProductionTable
      .addCase(getDashboardTotalProductionTable.pending, createPending('totalProductionTable'))
      .addCase(getDashboardTotalProductionTable.fulfilled, createFulfilled('totalProductionTable'))
      .addCase(getDashboardTotalProductionTable.rejected, createRejected('totalProductionTable'))
      // GET BJR BLOCK
      .addCase(getDasboardBjrBlockTable.pending, createPending('bjrBlockTable'))
      .addCase(getDasboardBjrBlockTable.fulfilled, createFulfilled('bjrBlockTable'))
      .addCase(getDasboardBjrBlockTable.rejected, createRejected('bjrBlockTable'))
      // GET BJR DASHBOARD
      .addCase(getBjrDashboard.pending, createPending('bjrDashboard'))
      .addCase(getBjrDashboard.fulfilled, createFulfilled('bjrDashboard'))
      .addCase(getBjrDashboard.rejected, createRejected('bjrDashboard'))
      // GET AKP DASHBOARD
      .addCase(getAkpDashboard.pending, createPending('akpDashboard'))
      .addCase(getAkpDashboard.fulfilled, createFulfilled('akpDashboard'))
      .addCase(getAkpDashboard.rejected, createRejected('akpDashboard'))
      // GET YIELD DASHBOARD
      .addCase(getYieldDashboard.pending, createPending('yieldDashboard'))
      .addCase(getYieldDashboard.fulfilled, createFulfilled('yieldDashboard'))
      .addCase(getYieldDashboard.rejected, createRejected('yieldDashboard'))
      // GET PRODUKSI DASHBOARD
      .addCase(getProduksiDashboard.pending, createPending('produksiDashboard'))
      .addCase(getProduksiDashboard.fulfilled, createFulfilled('produksiDashboard'))
      .addCase(getProduksiDashboard.rejected, createRejected('produksiDashboard'))
      // GET EMPLOYEE WAGES
      .addCase(getDasboardEmployeeWagesTable.pending, createPending('employeeWagesTable'))
      .addCase(getDasboardEmployeeWagesTable.fulfilled, createFulfilled('employeeWagesTable'))
      .addCase(getDasboardEmployeeWagesTable.rejected, createRejected('employeeWagesTable'))
      // GET EMPLOYEE WAGE DEDUCTION
      .addCase(getDasboardEmployeeWageDeductionTable.pending, createPending('employeeWageDeductionTable'))
      .addCase(getDasboardEmployeeWageDeductionTable.fulfilled, createFulfilled('employeeWageDeductionTable'))
      .addCase(getDasboardEmployeeWageDeductionTable.rejected, createRejected('employeeWageDeductionTable'))
      // GET DASHBOARD RKB MATERIAL
      .addCase(getDasboardRKBMaterial.pending, createPending('rkbTableMaterial'))
      .addCase(getDasboardRKBMaterial.fulfilled, createFulfilled('rkbTableMaterial'))
      .addCase(getDasboardRKBMaterial.rejected, createFulfilled('rkbTableMaterial'))
      // GET DASHBOAR RRP Table
      .addCase(getDasboardRrp.pending, createPending('rrpTable'))
      .addCase(getDasboardRrp.fulfilled, createFulfilled('rrpTable'))
      .addCase(getDasboardRrp.rejected, createRejected('rrpTable'))
      // GET DASHBOAR BPK Table
      .addCase(getDasboardBpk.pending, createPending('bpkTable'))
      .addCase(getDasboardBpk.fulfilled, createFulfilled('bpkTable'))
      .addCase(getDasboardBpk.rejected, createRejected('bpkTable'))
      // GET DASHBOAR BMP Table
      .addCase(getDasboardBmp.pending, createPending('bmpTable'))
      .addCase(getDasboardBmp.fulfilled, createFulfilled('bmpTable'))
      .addCase(getDasboardBmp.rejected, createRejected('bmpTable'))
      // GET DASHBOARD BPK Detail Table
      .addCase(getDasboardBpkDetail.pending, createPending('bpkTableDetail'))
      .addCase(getDasboardBpkDetail.fulfilled, createFulfilled('bpkTableDetail'))
      .addCase(getDasboardBpkDetail.rejected, createRejected('bpkTableDetail'))
      // GET DASHBOARD CROPBOOK
      .addCase(getDasboardCropbook.pending, createPending('cropbookTable'))
      .addCase(getDasboardCropbook.fulfilled, createFulfilled('cropbookTable'))
      .addCase(getDasboardCropbook.rejected, createRejected('cropbookTable'))
      // GET DASHBOAR RPMA
      .addCase(getDasboardRpma.pending, createPending('rpmaTable'))
      .addCase(getDasboardRpma.fulfilled, createFulfilled('rpmaTable'))
      .addCase(getDasboardRpma.rejected, createRejected('rpmaTable'))
      // GET DASHBOAR PMA
      .addCase(getPMA.pending, createPending('pmaTable'))
      .addCase(getPMA.fulfilled, createFulfilled('pmaTable'))
      .addCase(getPMA.rejected, createRejected('pmaTable'))
      // GET DASHBOAR PKS TONNAGE
      .addCase(getTonnagePKS.pending, createPending('pksTonnage'))
      .addCase(getTonnagePKS.fulfilled, createFulfilled('pksTonnage'))
      .addCase(getTonnagePKS.rejected, createRejected('pksTonnage'))
      // GET DASHBOAR GARDEN TONNAGE
      .addCase(getGardenTonnageReport.pending, createPending('tonnageGarden'))
      .addCase(getGardenTonnageReport.fulfilled, createFulfilled('tonnageGarden'))
      .addCase(getGardenTonnageReport.rejected, createRejected('tonnageGarden'))
      // GET DASHBOARD CHAPEL
      .addCase(getTableChapel.pending, createPending('chapelTable'))
      .addCase(getTableChapel.fulfilled, createFulfilled('chapelTable'))
      .addCase(getTableChapel.rejected, createRejected('chapelTable'))
      // GET BUDGETING PLAN
      .addCase(getBudgetingPlan.pending, createPending('getBudgetingPlan'))
      .addCase(getBudgetingPlan.fulfilled, createFulfilled('getBudgetingPlan'))
      .addCase(getBudgetingPlan.rejected, createRejected('getBudgetingPlan'))
      // GET BUDGETING REALIZATION
      .addCase(getBudgetingRealization.pending, createPending('getBudgetingRealization'))
      .addCase(getBudgetingRealization.fulfilled, createFulfilled('getBudgetingRealization'))
      .addCase(getBudgetingRealization.rejected, createRejected('getBudgetingRealization'))

      // GET BUDGETING VS REALIZATION
      .addCase(getBudgetingVsRealization.pending, createPending('getBudgetingVsRealization'))
      .addCase(getBudgetingVsRealization.fulfilled, createFulfilled('getBudgetingVsRealization'))
      .addCase(getBudgetingVsRealization.rejected, createRejected('getBudgetingVsRealization'))

      // EXPORT PLAN STATUS
      .addCase(exportBudgetingPlan.pending, createPending('exportPlanStatus'))
      .addCase(exportBudgetingPlan.fulfilled, createFulfilled('exportPlanStatus'))
      .addCase(exportBudgetingPlan.rejected, createRejected('exportPlanStatus'))
      .addCase(clearStateExportBudgetingPlan, createResetState('exportPlanStatus'))

      // EXPORT REALIZATION STATUS
      .addCase(exportBudgetingRealization.pending, createPending('exportRealizationStatus'))
      .addCase(exportBudgetingRealization.fulfilled, createFulfilled('exportRealizationStatus'))
      .addCase(exportBudgetingRealization.rejected, createRejected('exportRealizationStatus'))
      .addCase(clearStateExportBudgetingRealization, createResetState('exportRealizationStatus'))

      // EXPORT REALIZATION STATUS
      .addCase(exportChapel.pending, createPending('exportChapelStatus'))
      .addCase(exportChapel.fulfilled, createFulfilled('exportChapelStatus'))
      .addCase(exportChapel.rejected, createRejected('exportChapelStatus'))
      .addCase(clearStateExportChapel, createResetState('exportChapelStatus'))
  }
})


const searchInArray = (slug: string, arr: any[]): DashboardIframeType => {
  const res = arr?.find((iframe: any) => iframe?.slug == slug)
  return res == undefined ? {} : res
}

interface DashboardIframeType {
  label?: string
  slug?: string
  position?: 'full' | 'left' | 'right'
  arr: any[]
  data?: {
    iframe: string
  }
}