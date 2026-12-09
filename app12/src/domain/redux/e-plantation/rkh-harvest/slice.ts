import { RkhHarvestPaging, RkhHarvestType } from '@app/model/RkhHarvest'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'

import {
  clearStateCreateRKHHarvest,
  createRKHHarvest,
  updateRKHHarvest,
  clearStateUpdateRKHHarvest,
  // deleteRKHHarvest,
  // clearStateDeleteRKHHarvest,
  getRKHHarvestDetail,
  getRKHHarvestPaging,
  exportRKHHarvestCsv,
  clearStateExportRKHHarvestCsv
} from '@domain/redux/e-plantation/rkh-harvest/actions'


import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  // deleteStatus: makeResponse<any, ErrorType>(),
  RKHHarvestDetail: makeResponse<RkhHarvestType, ErrorType>(),
  RKHHarvestPaging: makeResponse<RkhHarvestPaging, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type RKHHarvestState = typeof initialState

export const RKHHarvestSlice = createSlice({
  name: 'RKHHarvestSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE RKHHarvest
      .addCase(createRKHHarvest.pending, createPending('createStatus'))
      .addCase(createRKHHarvest.fulfilled, createFulfilled('createStatus'))
      .addCase(createRKHHarvest.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateRKHHarvest, createResetState('createStatus'))

      // UPDATE RKHHarvest
      .addCase(updateRKHHarvest.pending, createPending('updateStatus'))
      .addCase(updateRKHHarvest.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateRKHHarvest.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateRKHHarvest, createResetState('updateStatus'))

      // DELETE RKHHarvest
      // .addCase(deleteRKHHarvest.pending, createPending('deleteStatus'))
      // .addCase(deleteRKHHarvest.fulfilled, createFulfilled('deleteStatus'))
      // .addCase(deleteRKHHarvest.rejected, createRejected('deleteStatus'))
      // .addCase(clearStateDeleteRKHHarvest, createResetState('deleteStatus'))

      // GET RKHHarvest DETAIL
      .addCase(getRKHHarvestDetail.pending, createPending('RKHHarvestDetail'))
      .addCase(getRKHHarvestDetail.fulfilled, createFulfilled('RKHHarvestDetail'))
      .addCase(getRKHHarvestDetail.rejected, createRejected('RKHHarvestDetail'))

      // GET RKHHarvest PAGING
      .addCase(getRKHHarvestPaging.pending, createPending('RKHHarvestPaging'))
      .addCase(getRKHHarvestPaging.fulfilled, createFulfilled('RKHHarvestPaging'))
      .addCase(getRKHHarvestPaging.rejected, createRejected('RKHHarvestPaging'))

      // EXPORT RKHHarvest STATUS
      .addCase(exportRKHHarvestCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportRKHHarvestCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportRKHHarvestCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportRKHHarvestCsv, createResetState('exportCsvStatus'))
  }
})