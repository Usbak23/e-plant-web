import { BkmTakeCarePaging, DocsRespBkmType } from '@app/model/BkmTakeCare'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateBkmTakeCare,
  clearStateDeleteBkmTakeCare,
  clearStateExportBkmTakeCaresCsv,
  clearStateUpdateBkmTakeCare,
  createBkmTakeCare,
  deleteBkmTakeCare,
  exportBkmTakeCaresCsv,
  getBkmTakeCareDetail,
  getBkmTakeCarePaging,
  clearStateGetBKMTakeCarePaging,
  updateBkmTakeCare
} from '@domain/redux/e-plantation/bkm-take-care/actions'

import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  bkmTakeCareDetail: makeResponse<DocsRespBkmType, ErrorType>(),
  bkmTakeCaresPaging: makeResponse<BkmTakeCarePaging, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type BkmTakeCareState = typeof initialState

export const bkmTakeCareSlice = createSlice({
  name: 'bkmTakeCareSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE BKM TAKE CARE
      .addCase(createBkmTakeCare.pending, createPending('createStatus'))
      .addCase(createBkmTakeCare.fulfilled, createFulfilled('createStatus'))
      .addCase(createBkmTakeCare.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateBkmTakeCare, createResetState('createStatus'))

      // UPDATE BKM TAKE CARE
      .addCase(updateBkmTakeCare.pending, createPending('updateStatus'))
      .addCase(updateBkmTakeCare.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateBkmTakeCare.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateBkmTakeCare, createResetState('updateStatus'))

      // DELETE BKM TAKE CARE
      .addCase(deleteBkmTakeCare.pending, createPending('deleteStatus'))
      .addCase(deleteBkmTakeCare.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteBkmTakeCare.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteBkmTakeCare, createResetState('deleteStatus'))

      // GET BKM TAKE CARE DETAIL
      .addCase(getBkmTakeCareDetail.pending, createPending('bkmTakeCareDetail'))
      .addCase(getBkmTakeCareDetail.fulfilled, createFulfilled('bkmTakeCareDetail'))
      .addCase(getBkmTakeCareDetail.rejected, createRejected('bkmTakeCareDetail'))

      // GET BKM TAKE CARE PAGING
      .addCase(getBkmTakeCarePaging.pending, createPending('bkmTakeCaresPaging'))
      .addCase(getBkmTakeCarePaging.fulfilled, createFulfilled('bkmTakeCaresPaging'))
      .addCase(getBkmTakeCarePaging.rejected, createRejected('bkmTakeCaresPaging'))
      .addCase(clearStateGetBKMTakeCarePaging, createResetState('BkmTakeCarePaging'))

      // EXPORT BKM TAKE CARE
      .addCase(exportBkmTakeCaresCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportBkmTakeCaresCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportBkmTakeCaresCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportBkmTakeCaresCsv, createResetState('exportCsvStatus'))
  }
})