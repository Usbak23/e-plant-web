import { CostPaging, CostType } from '@app/model/Cost'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateCost,
  clearStateDeleteCost,
  clearStateExportCostsCsv,
  clearStateUpdateCost,
  createCost,
  deleteCost,
  exportCostsCsv,
  // getCostDetail,
  getCostList,
  getCostPaging,
  updateCost
} from '@domain/redux/e-plantation/cost/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, HTTPErrorType>(),
  // costDetail: makeResponse<CostType, HTTPErrorType>(),
  costsPaging: makeResponse<CostPaging, ErrorType>(),
  costsList: makeResponse<CostType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type CostState = typeof initialState

export const costSlice = createSlice({
  name: 'costSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE COST
      .addCase(createCost.pending, createPending('createStatus'))
      .addCase(createCost.fulfilled, createFulfilled('createStatus'))
      .addCase(createCost.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateCost, createResetState('createStatus'))

      // UPDATE COST
      .addCase(updateCost.pending, createPending('updateStatus'))
      .addCase(updateCost.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateCost.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateCost, createResetState('updateStatus'))

      // DELETE COST
      .addCase(deleteCost.pending, createPending('deleteStatus'))
      .addCase(deleteCost.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteCost.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteCost, createResetState('deleteStatus'))

      // GET COST DETAIL
      // .addCase(getCostDetail.pending, createPending('CostDetail'))
      // .addCase(getCostDetail.fulfilled, createFulfilled('CostDetail'))
      // .addCase(getCostDetail.rejected, createRejected('CostDetail'))

      // GET COST PAGING
      .addCase(getCostPaging.pending, createPending('costsPaging'))
      .addCase(getCostPaging.fulfilled, createFulfilled('costsPaging'))
      .addCase(getCostPaging.rejected, createRejected('costsPaging'))

      // GET COST LIST
      .addCase(getCostList.pending, createPending('CostsList'))
      .addCase(getCostList.fulfilled, createFulfilled('CostsList'))
      .addCase(getCostList.rejected, createRejected('CostsList'))

      // EXPORT STATUS
      .addCase(exportCostsCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportCostsCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportCostsCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportCostsCsv, createResetState('exportCsvStatus'))
  }
})