import { RkhPaging, RkhType, RkhBlockList, RkhListNormSubActivity } from '@app/model/Rkh'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'

import {
  clearStateCreateRKH,
  createRKH,
  updateRKH,
  clearStateUpdateRKH,
  deleteRKH,
  clearStateDeleteRKH,
  getRKHDetail,
  getRKHPaging,
  exportRKHCsv,
  clearStateExportRKHCsv,
  getRkhBlockList,
  exportDetailRKHCsv,
  clearStateExportDetailRKHCsv,
  getRkhListNormSubActivity
} from '@domain/redux/e-plantation/rkh/actions'


import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  rkhDetail: makeResponse<RkhType, ErrorType>(),
  rkhBlockList: makeResponse<RkhBlockList[], ErrorType>(),
  rkhListNormSubActivity: makeResponse<RkhListNormSubActivity[], ErrorType>(),
  rkhPaging: makeResponse<RkhPaging, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  exportDetailCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type RKHState = typeof initialState

export const rkhSlice = createSlice({
  name: 'rkhSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE RKH
      .addCase(createRKH.pending, createPending('createStatus'))
      .addCase(createRKH.fulfilled, createFulfilled('createStatus'))
      .addCase(createRKH.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateRKH, createResetState('createStatus'))

      // UPDATE RKH
      .addCase(updateRKH.pending, createPending('updateStatus'))
      .addCase(updateRKH.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateRKH.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateRKH, createResetState('updateStatus'))

      // DELETE RKH
      .addCase(deleteRKH.pending, createPending('deleteStatus'))
      .addCase(deleteRKH.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteRKH.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteRKH, createResetState('deleteStatus'))

      // GET BLOCK RKH LIST
      .addCase(getRkhBlockList.pending, createPending('rkhBlockList'))
      .addCase(getRkhBlockList.fulfilled, createFulfilled('rkhBlockList'))
      .addCase(getRkhBlockList.rejected, createRejected('rkhBlockList'))

      // GET RKH DETAIL
      .addCase(getRKHDetail.pending, createPending('rkhDetail'))
      .addCase(getRKHDetail.fulfilled, createFulfilled('rkhDetail'))
      .addCase(getRKHDetail.rejected, createRejected('rkhDetail'))

      // GET RKH PAGING
      .addCase(getRKHPaging.pending, createPending('rkhPaging'))
      .addCase(getRKHPaging.fulfilled, createFulfilled('rkhPaging'))
      .addCase(getRKHPaging.rejected, createRejected('rkhPaging'))

      // EXPORT RKH STATUS
      .addCase(exportRKHCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportRKHCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportRKHCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportRKHCsv, createResetState('exportCsvStatus'))

      // EXPORT RKH DETAIL STATUS
      .addCase(exportDetailRKHCsv.pending, createPending('exportDetailCsvStatus'))
      .addCase(exportDetailRKHCsv.fulfilled, createFulfilled('exportDetailCsvStatus'))
      .addCase(exportDetailRKHCsv.rejected, createRejected('exportDetailCsvStatus'))
      .addCase(clearStateExportDetailRKHCsv, createResetState('exportDetailCsvStatus'))

      // GET LIST NORM SUBACTIVITY
      .addCase(getRkhListNormSubActivity.pending, createPending('rkhListNormSubActivity'))
      .addCase(getRkhListNormSubActivity.fulfilled, createFulfilled('rkhListNormSubActivity'))
      .addCase(getRkhListNormSubActivity.rejected, createRejected('rkhListNormSubActivity'))
  }
})