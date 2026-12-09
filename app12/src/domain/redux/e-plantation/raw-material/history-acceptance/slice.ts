import { createSlice } from '@reduxjs/toolkit'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createResetState } from '@domain/redux/utils/action'
import {
  clearStateCreateRMHistoryAcceptance,
  clearStateDeleteRMHistoryAcceptance,
  clearStateUpdateRMHistoryAcceptance,
  createRMHistoryAcceptance,
  deleteRMHistoryAcceptance,
  getRMHistoryAcceptanceDetail,
  getRMHistoryAcceptancePaging,
  updateRMHistoryAcceptance
} from '@domain/redux/e-plantation/raw-material/history-acceptance/actions'
import { UnboxPromise } from '@app/model/Base'
import { HistoryAcceptance } from '@domain/services/e-plantation/raw-material/HistoryAcceptance'
import { HTTPErrorType } from '@app/model/ResponseType'

export const initialState = {
  historyAcceptancePaging: makeResponse<UnboxPromise<ReturnType<HistoryAcceptance['pagingHistoryAcceptance']>>['data']['response'], HTTPErrorType>(),
  createStatus: makeResponse<UnboxPromise<ReturnType<HistoryAcceptance['createHistoryAcceptance']>>['data']['response'], HTTPErrorType>(),
  updateStatus: makeResponse<UnboxPromise<ReturnType<HistoryAcceptance['updateHistoryAcceptance']>>['data']['response'], HTTPErrorType>(),
  deleteStatus: makeResponse<UnboxPromise<ReturnType<HistoryAcceptance['deleteHistoryAcceptance']>>['data']['response'], HTTPErrorType>(),
  historyAcceptanceDetail: makeResponse<UnboxPromise<ReturnType<HistoryAcceptance['detailHistoryAcceptance']>>['data']['response'], HTTPErrorType>(),
}

export const historyAcceptanceSlice = createSlice({
  name: 'historyAcceptanceSlice',
  initialState: initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // GET RAW MATERIAL HISTORY ACCEPTANCE PAGING
      .addCase(getRMHistoryAcceptancePaging.pending, createPending(Object.keys(initialState)[0]))
      .addCase(getRMHistoryAcceptancePaging.fulfilled, createFulfilled(Object.keys(initialState)[0]))
      .addCase(getRMHistoryAcceptancePaging.rejected, createRejected(Object.keys(initialState)[0]))

      // CREATE RAW MATERIAL HISTORY ACCEPTANCE
      .addCase(createRMHistoryAcceptance.pending, createPending(Object.keys(initialState)[1]))
      .addCase(createRMHistoryAcceptance.fulfilled, createFulfilled(Object.keys(initialState)[1]))
      .addCase(createRMHistoryAcceptance.rejected, createRejected(Object.keys(initialState)[1]))
      .addCase(clearStateCreateRMHistoryAcceptance, createResetState(Object.keys(initialState)[1]))

      // UPDATE RAW MATERIAL HISTORY ACCEPTANCE
      .addCase(updateRMHistoryAcceptance.pending, createPending(Object.keys(initialState)[2]))
      .addCase(updateRMHistoryAcceptance.fulfilled, createFulfilled(Object.keys(initialState)[2]))
      .addCase(updateRMHistoryAcceptance.rejected, createRejected(Object.keys(initialState)[2]))
      .addCase(clearStateUpdateRMHistoryAcceptance, createResetState(Object.keys(initialState)[2]))

      // DELETE RAW MATERIAL HISTORY ACCEPTANCE
      .addCase(deleteRMHistoryAcceptance.pending, createPending(Object.keys(initialState)[3]))
      .addCase(deleteRMHistoryAcceptance.fulfilled, createFulfilled(Object.keys(initialState)[3]))
      .addCase(deleteRMHistoryAcceptance.rejected, createRejected(Object.keys(initialState)[3]))
      .addCase(clearStateDeleteRMHistoryAcceptance, createResetState(Object.keys(initialState)[3]))

      // GET RAW MATERIAL HISTORY ACCEPTANCE
      .addCase(getRMHistoryAcceptanceDetail.pending, createPending(Object.keys(initialState)[4]))
      .addCase(getRMHistoryAcceptanceDetail.fulfilled, createFulfilled(Object.keys(initialState)[4]))
      .addCase(getRMHistoryAcceptanceDetail.rejected, createRejected(Object.keys(initialState)[4]))
  }
})