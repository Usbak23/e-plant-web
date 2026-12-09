import {createSlice} from '@reduxjs/toolkit'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createResetState } from '@domain/redux/utils/action'
import {
  clearStateDeleteRMHistoryPurchase,
  clearStateUpdateRMHistoryPurchase,
  createRMHistoryPurchase,
  deleteRMHistoryPurchase, getRMHistoryPurchaseDetail,
  getRMHistoryPurchasePaging,
  updateRMHistoryPurchase
} from '@domain/redux/e-plantation/raw-material/history-purchase/actions'
import { UnboxPromise } from '@app/model/Base'
import { HistoryPurchase } from '@domain/services/e-plantation/raw-material/HistoryPurchase'
import { HTTPErrorType } from '@app/model/ResponseType'

export const initialState = {
  createStatus: makeResponse<UnboxPromise<ReturnType<HistoryPurchase['createHistoryPurchase']>>['data']['response'], HTTPErrorType>(),
  updateStatus: makeResponse<UnboxPromise<ReturnType<HistoryPurchase['updateHistoryPurchase']>>['data']['response'], HTTPErrorType>(),
  deleteStatus: makeResponse<UnboxPromise<ReturnType<HistoryPurchase['detailHistoryPurchase']>>['data']['response'], HTTPErrorType>(),
  historyPurchaseDetail: makeResponse<UnboxPromise<ReturnType<HistoryPurchase['detailHistoryPurchase']>>['data']['response'], HTTPErrorType>(),
  historyPurchasePaging: makeResponse<UnboxPromise<ReturnType<HistoryPurchase['pagingHistoryPurchase']>>['data']['response'], HTTPErrorType>(),
}

export const historyPurchaseSlice = createSlice({
  name: 'historyPurchaseSlice',
  initialState: initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE RAW MATERIAL HISTORY PURCHASE
      .addCase(createRMHistoryPurchase.pending, createPending(Object.keys(initialState)[0]))
      .addCase(createRMHistoryPurchase.fulfilled, createFulfilled(Object.keys(initialState)[0]))
      .addCase(createRMHistoryPurchase.rejected, createRejected(Object.keys(initialState)[0]))

      // UPDATE RAW MATERIAL HISTORY PURCHASE
      .addCase(updateRMHistoryPurchase.pending, createPending(Object.keys(initialState)[1]))
      .addCase(updateRMHistoryPurchase.fulfilled, createFulfilled(Object.keys(initialState)[1]))
      .addCase(updateRMHistoryPurchase.rejected, createRejected(Object.keys(initialState)[1]))
      .addCase(clearStateUpdateRMHistoryPurchase, createResetState(Object.keys(initialState)[1]))

      // DELETE RAW MATERIAL HISTORY PURCHASE
      .addCase(deleteRMHistoryPurchase.pending, createPending(Object.keys(initialState)[2]))
      .addCase(deleteRMHistoryPurchase.fulfilled, createFulfilled(Object.keys(initialState)[2]))
      .addCase(deleteRMHistoryPurchase.rejected, createRejected(Object.keys(initialState)[2]))
      .addCase(clearStateDeleteRMHistoryPurchase, createResetState(Object.keys(initialState)[2]))

      // DETAIL RAW MATERIAL HISTORY PURCHASE
      .addCase(getRMHistoryPurchaseDetail.pending, createPending(Object.keys(initialState)[3]))
      .addCase(getRMHistoryPurchaseDetail.fulfilled, createFulfilled(Object.keys(initialState)[3]))
      .addCase(getRMHistoryPurchaseDetail.rejected, createRejected(Object.keys(initialState)[3]))

      // GET RAW MATERIAL HISTORY PURCHASE PAGING
      .addCase(getRMHistoryPurchasePaging.pending, createPending(Object.keys(initialState)[4]))
      .addCase(getRMHistoryPurchasePaging.fulfilled, createFulfilled(Object.keys(initialState)[4]))
      .addCase(getRMHistoryPurchasePaging.rejected, createRejected(Object.keys(initialState)[4]))
  }
})