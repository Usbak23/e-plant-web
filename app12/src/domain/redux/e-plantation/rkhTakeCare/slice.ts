import { RkhTakeCareListType, RkhTakeCarePaging, RkhTakeCareType } from '@app/model/RkhTakeCare'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'

import {
  clearStateCreateRKHTakeCare,
  createRKHTakeCare,
  updateRKHTakeCare,
  clearStateUpdateRKHTakeCare,
  deleteRKHTakeCare,
  clearStateDeleteRKHTakeCare,
  getRKHTakeCareDetail,
  getRKHTakeCarePaging,
  getRKHTakeCareList,
  exportRKHTakeCareCsv,
  clearStateExportRKHTakeCareCsv,
  clearStateGetRKHTakeCareDetail,
} from '@domain/redux/e-plantation/rkhTakeCare/actions'


import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  getRKHTakeCareDetail: makeResponse<RkhTakeCareType, ErrorType>(),
  getRKHTakeCarePaging: makeResponse<RkhTakeCarePaging, ErrorType>(),
  rkhTakeCareList: makeResponse<RkhTakeCareListType, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type RKHTakeCareState = typeof initialState

export const rkhTakeCareSlice = createSlice({
  name: 'rkhTakeCareSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE RKHTakeCare
      .addCase(createRKHTakeCare.pending, createPending('createStatus'))
      .addCase(createRKHTakeCare.fulfilled, createFulfilled('createStatus'))
      .addCase(createRKHTakeCare.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateRKHTakeCare, createResetState('createStatus'))

      // UPDATE RKHTakeCare
      .addCase(updateRKHTakeCare.pending, createPending('updateStatus'))
      .addCase(updateRKHTakeCare.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateRKHTakeCare.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateRKHTakeCare, createResetState('updateStatus'))

      // DELETE RKHTakeCare
      .addCase(deleteRKHTakeCare.pending, createPending('deleteStatus'))
      .addCase(deleteRKHTakeCare.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteRKHTakeCare.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteRKHTakeCare, createResetState('deleteStatus'))

      // GET RKHTakeCare
      .addCase(getRKHTakeCareDetail.pending, createPending('getRKHTakeCareDetail'))
      .addCase(getRKHTakeCareDetail.fulfilled, createFulfilled('getRKHTakeCareDetail'))
      .addCase(getRKHTakeCareDetail.rejected, createRejected('getRKHTakeCareDetail'))
      .addCase(clearStateGetRKHTakeCareDetail, createResetState('getRKHTakeCareDetail'))

      // GET RKHTakeCare PAGING
      .addCase(getRKHTakeCarePaging.pending, createPending('getRKHTakeCarePaging'))
      .addCase(getRKHTakeCarePaging.fulfilled, createFulfilled('getRKHTakeCarePaging'))
      .addCase(getRKHTakeCarePaging.rejected, createRejected('getRKHTakeCarePaging'))

      // GET RKHTakeCare List 
      .addCase(getRKHTakeCareList.pending, createPending('rkhTakeCareList'))
      .addCase(getRKHTakeCareList.fulfilled, createFulfilled('rkhTakeCareList'))
      .addCase(getRKHTakeCareList.rejected, createRejected('rkhTakeCareList'))

      // EXPORT RKHTakeCare STATUS
      .addCase(exportRKHTakeCareCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportRKHTakeCareCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportRKHTakeCareCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportRKHTakeCareCsv, createResetState('exportCsvStatus'))
  }
})