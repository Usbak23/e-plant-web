import { AkpLinesType, AkpPaging, AkpType } from "@app/model/Akp"
import { ErrorType, HTTPErrorType } from "@app/model/ResponseType"
import {
  clearStateCreateAkp,
  clearStateDeleteAkp,
  clearStateExportAkpCsv,
  clearStateUpdateAkp,
  createAkp,
  clearStateGetAKPPaging,
  deleteAkp,
  exportAkponCsv,
  getAkponDetail,
  getAkponList,
  getAkponPaging,
  updateAkp
} from "@domain/redux/e-plantation/akp/actions"
import { createResetState } from "@domain/redux/utils/action"
import { createFulfilled, createPending, createRejected, makeResponse } from "@domain/redux/utils/state"
import { createSlice } from "@reduxjs/toolkit"

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  akponDetail: makeResponse<AkpType, ErrorType>(),
  akponPaging: makeResponse<AkpPaging, ErrorType>(),
  akponList: makeResponse<AkpLinesType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type AkpState = typeof initialState

export const akpSlice = createSlice({
  name: 'akpSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE AKP
      .addCase(createAkp.pending, createPending('createStatus'))
      .addCase(createAkp.fulfilled, createFulfilled('createStatus'))
      .addCase(createAkp.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateAkp, createResetState('createStatus'))

      // UPDATE AKP
      .addCase(updateAkp.pending, createPending('updateStatus'))
      .addCase(updateAkp.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateAkp.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateAkp, createResetState('updateStatus'))

      // DELETE AKP
      .addCase(deleteAkp.pending, createPending('deleteStatus'))
      .addCase(deleteAkp.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteAkp.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteAkp, createResetState('deleteStatus'))

      // GET AKP DETAIL 
      .addCase(getAkponDetail.pending, createPending('akponDetail'))
      .addCase(getAkponDetail.fulfilled, createFulfilled('akponDetail'))
      .addCase(getAkponDetail.rejected, createRejected('akponDetail'))

      // GET ORGANIZATION PAGING
      .addCase(getAkponPaging.pending, createPending('akponPaging'))
      .addCase(getAkponPaging.fulfilled, createFulfilled('akponPaging'))
      .addCase(getAkponPaging.rejected, createRejected('akponPaging'))
      .addCase(clearStateGetAKPPaging, createResetState('akponPaging'))
      // GET ORGANIZATION LIST
      .addCase(getAkponList.pending, createPending('akponList'))
      .addCase(getAkponList.fulfilled, createFulfilled('akponList'))
      .addCase(getAkponList.rejected, createRejected('akponList'))

      // EXPORT STATUS
      .addCase(exportAkponCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportAkponCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportAkponCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportAkpCsv, createResetState('exportCsvStatus'))
  }
})