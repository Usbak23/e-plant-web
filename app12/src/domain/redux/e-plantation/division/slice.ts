import { DivisionPaging, DivisionType } from '@app/model/Division'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateDivision,
  clearStateDeleteDivision, clearStateExportDivisionsCsv,
  clearStateUpdateDivision,
  createDivision,
  deleteDivision,
  exportDivisionsCsv,
  getDivisionDetail,
  getDivisionList,
  getDivisionPaging,
  updateDivision,
  clearStateGetDivisionList
} from '@domain/redux/e-plantation/division/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  divisionDetail: makeResponse<DivisionType, ErrorType>(),
  divisionsPaging: makeResponse<DivisionPaging, ErrorType>(),
  divisionsList: makeResponse<DivisionType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type DivisionState = typeof initialState

export const divisionSlice = createSlice({
  name: 'divisionSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE DIVISION
      .addCase(createDivision.pending, createPending('createStatus'))
      .addCase(createDivision.fulfilled, createFulfilled('createStatus'))
      .addCase(createDivision.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateDivision, createResetState('createStatus'))

      // UPDATE DIVISION
      .addCase(updateDivision.pending, createPending('updateStatus'))
      .addCase(updateDivision.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateDivision.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateDivision, createResetState('updateStatus'))

      // DELETE DIVISION
      .addCase(deleteDivision.pending, createPending('deleteStatus'))
      .addCase(deleteDivision.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteDivision.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteDivision, createResetState('deleteStatus'))

      // GET DIVISION DETAIL
      .addCase(getDivisionDetail.pending, createPending('divisionDetail'))
      .addCase(getDivisionDetail.fulfilled, createFulfilled('divisionDetail'))
      .addCase(getDivisionDetail.rejected, createRejected('divisionDetail'))

      // GET DIVISION PAGING
      .addCase(getDivisionPaging.pending, createPending('divisionsPaging'))
      .addCase(getDivisionPaging.fulfilled, createFulfilled('divisionsPaging'))
      .addCase(getDivisionPaging.rejected, createRejected('divisionsPaging'))

      // GET DIVISION LIST
      .addCase(getDivisionList.pending, createPending('divisionsList'))
      .addCase(getDivisionList.fulfilled, createFulfilled('divisionsList'))
      .addCase(getDivisionList.rejected, createRejected('divisionsList'))
      .addCase(clearStateGetDivisionList, createResetState('divisionsList'))

      // EXPORT STATUS
      .addCase(exportDivisionsCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportDivisionsCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportDivisionsCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportDivisionsCsv, createResetState('exportCsvStatus'))
  }
})