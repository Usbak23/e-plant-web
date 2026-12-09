import { BPBKSType } from '@app/model/Bpbks'
import { OrganizationPaging, OrganizationType } from '@app/model/Organization'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateBPBKS,
  clearStateDeleteBPBKS,
  clearStateExportBPBKSXls,
  clearStateUpdateBPBKS,
  createBPBKS,
  clearStatePagingBPBKS,
  deleteBPBKS,
  getBPBKSList,
  getBPBKSPaging,
  updateBPBKS,
  exportBPBKSXls,
  scanQRBPBKS,
  clearStateScanQRBPBKS
} from '@domain/redux/e-plantation/bpbks/actions'

import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  bpbksPaging: makeResponse<BPBKSType, ErrorType>(),
  bpbksList: makeResponse<BPBKSType, ErrorType>(),
  exportXlsStatus: makeResponse<any, HTTPErrorType>(),
  scanQRStatus: makeResponse<any, ErrorType>()
}

export type BPBKSState = typeof initialState

export const bpbksSlice = createSlice({
  name: 'bpbksSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE BPBKS
      .addCase(createBPBKS.pending, createPending('createStatus'))
      .addCase(createBPBKS.fulfilled, createFulfilled('createStatus'))
      .addCase(createBPBKS.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateBPBKS, createResetState('createStatus'))

      // UPDATE BPBKS
      .addCase(updateBPBKS.pending, createPending('updateStatus'))
      .addCase(updateBPBKS.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateBPBKS.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateBPBKS, createResetState('updateStatus'))

      // DELETE BPBKS
      .addCase(deleteBPBKS.pending, createPending('deleteStatus'))
      .addCase(deleteBPBKS.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteBPBKS.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteBPBKS, createResetState('deleteStatus'))

      // GET BPBKS PAGING
      .addCase(getBPBKSPaging.pending, createPending('bpbksPaging'))
      .addCase(getBPBKSPaging.fulfilled, createFulfilled('bpbksPaging'))
      .addCase(getBPBKSPaging.rejected, createRejected('bpbksPaging'))
      .addCase(clearStatePagingBPBKS, createResetState('bpbksPaging'))

      // GET BPBKS LIST
      .addCase(getBPBKSList.pending, createPending('bpbksList'))
      .addCase(getBPBKSList.fulfilled, createFulfilled('bpbksList'))
      .addCase(getBPBKSList.rejected, createRejected('bpbksList'))

      // EXPORT STATUS
      .addCase(exportBPBKSXls.pending, createPending('exportXlsStatus'))
      .addCase(exportBPBKSXls.fulfilled, createFulfilled('exportXlsStatus'))
      .addCase(exportBPBKSXls.rejected, createRejected('exportXlsStatus'))
      .addCase(clearStateExportBPBKSXls, createResetState('exportXlsStatus'))

      // SCAN QR
      .addCase(scanQRBPBKS.pending, createPending('scanQRStatus'))
      .addCase(scanQRBPBKS.fulfilled, createFulfilled('scanQRStatus'))
      .addCase(scanQRBPBKS.rejected, createRejected('scanQRStatus'))
      .addCase(clearStateScanQRBPBKS, createResetState('scanQRStatus'))
  }
})