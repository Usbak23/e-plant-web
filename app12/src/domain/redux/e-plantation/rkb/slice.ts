import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import { RKBDetailType, RKBPaging, RkbSummary, RKBType, RKBTypeSummary } from '@app/model/RKB'

import {
  clearStateCreateRKB,
  clearStateUpdateRKB,
  clearStateExportRKBsXls,
  clearStateCreateRKBSummary,
  createRKB,
  exportRKBXls,
  getRKBDetail,
  getRKBPaging,
  updateRKB,
  clearStateGetRKBPaging,
  getRKBSummary
} from '@domain/redux/e-plantation/rkb/actions'

import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  rkbDetail: makeResponse<RKBDetailType, ErrorType>(),
  rkbSummary: makeResponse<RKBTypeSummary, ErrorType>(),
  rkbsPaging: makeResponse<RKBPaging, ErrorType>(),
  exportRKBStatus: makeResponse<any, HTTPErrorType>()
}

export type RKBState = typeof initialState

export const rkbSlice = createSlice({
  name: 'rkbSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE RKB
      .addCase(createRKB.pending, createPending('createStatus'))
      .addCase(createRKB.fulfilled, createFulfilled('createStatus'))
      .addCase(createRKB.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateRKB, createResetState('createStatus'))

      // UPDATE RKB
      .addCase(updateRKB.pending, createPending('updateStatus'))
      .addCase(updateRKB.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateRKB.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateRKB, createResetState('updateStatus'))

      // GET RKB DETAIL
      .addCase(getRKBDetail.pending, createPending('rkbDetail'))
      .addCase(getRKBDetail.fulfilled, createFulfilled('rkbDetail'))
      .addCase(getRKBDetail.rejected, createRejected('rkbDetail'))

      // GET RKB DETAIL
      .addCase(getRKBSummary.pending, createPending('rkbSummary'))
      .addCase(getRKBSummary.fulfilled, createFulfilled('rkbSummary'))
      .addCase(getRKBSummary.rejected, createRejected('rkbSummary'))
      .addCase(clearStateCreateRKBSummary, createResetState('rkbSummary'))


      // GET RKB PAGING
      .addCase(getRKBPaging.pending, createPending('rkbsPaging'))
      .addCase(getRKBPaging.fulfilled, createFulfilled('rkbsPaging'))
      .addCase(getRKBPaging.rejected, createRejected('rkbsPaging'))
      .addCase(clearStateGetRKBPaging, createResetState('rkbsPaging'))

      // EXPORT STATUS
      .addCase(exportRKBXls.pending, createPending('exportRKBStatus'))
      .addCase(exportRKBXls.fulfilled, createFulfilled('exportRKBStatus'))
      .addCase(exportRKBXls.rejected, createRejected('exportRKBStatus'))
      .addCase(clearStateExportRKBsXls, createResetState('exportRKBStatus'))
  }
})