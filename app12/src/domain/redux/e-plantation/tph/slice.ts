import { ErrorType } from '@app/model/ResponseType'
import { TPHType } from '@app/model/TPH'
import {
  clearStateCreateTPH,
  clearStateDeleteTPH,
  clearStateUpdateTPH,
  createTPH,
  deleteTPH,
  getTPHDetail,
  getTHPList,
  getTPHPaging,
  updateTPH,
  downloadTemplateTPH,
  clearStateDownloadTemplateTPH,
  importTPH,
  clearStateImportTPH,
} from '@domain/redux/e-plantation/tph/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  tphsDetail: makeResponse<TPHType, ErrorType>(),
  tphsPaging: makeResponse<any, ErrorType>(),
  tphsList: makeResponse<TPHType[], ErrorType>(),
  downloadTemplateStatus: makeResponse<any, ErrorType>(),
  importStatus: makeResponse<any, ErrorType>()
}

export type TPHState = typeof initialState

export const tphSlice = createSlice({
  name: 'tphSlice',
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CREATE TPH 
      .addCase(createTPH.pending, createPending('createStatus'))
      .addCase(createTPH.fulfilled, createFulfilled('createStatus'))
      .addCase(createTPH.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateTPH, createResetState('createStatus'))

      // UPDATE TPH
      .addCase(updateTPH.pending, createPending('updateStatus'))
      .addCase(updateTPH.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateTPH.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateTPH, createResetState('updateStatus'))

      // DELETE TPH
      .addCase(deleteTPH.pending, createPending('deleteStatus'))
      .addCase(deleteTPH.fulfilled, createFulfilled('updateStatus'))
      .addCase(deleteTPH.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteTPH, createResetState('deleteStatus'))

      // GET TPH PAGING
      .addCase(getTPHPaging.pending, createPending('tphsPaging'))
      .addCase(getTPHPaging.fulfilled, createFulfilled('tphsPaging'))
      .addCase(getTPHPaging.rejected, createRejected('tphsPaging'))

      // GET TPH DIVISION
      .addCase(getTPHDetail.pending, createPending('tphsDetail'))
      .addCase(getTPHDetail.fulfilled, createFulfilled('tphsDetail'))
      .addCase(getTPHDetail.rejected, createRejected('tphsDetail'))

      // GET TPH LIST
      .addCase(getTHPList.pending, createPending('tphsList'))
      .addCase(getTHPList.fulfilled, createFulfilled('tphsList'))
      .addCase(getTHPList.rejected, createRejected('tphsList'))

      // DOWNLOAD TEMPLATE TPH
      .addCase(downloadTemplateTPH.pending, createPending('downloadTemplateStatus'))
      .addCase(downloadTemplateTPH.fulfilled, createFulfilled('downloadTemplateStatus'))
      .addCase(downloadTemplateTPH.rejected, createRejected('downloadTemplateStatus'))
      .addCase(clearStateDownloadTemplateTPH, createResetState('downloadTemplateStatus'))

      // IMPORT TPH
      .addCase(importTPH.pending, createPending('importStatus'))
      .addCase(importTPH.fulfilled, createFulfilled('importStatus'))
      .addCase(importTPH.rejected, createRejected('importStatus'))
      .addCase(clearStateImportTPH, createResetState('importStatus'))
  }
})