import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'
import { PmaDetailType, PmaPaging, PmaType } from '@app/model/Pma'
import {
  clearStateCreatePma,
  clearStateDeletePma,
  clearStateDeletePmaEmployee,
  clearStateExportPmaCsv,
  clearStateUpdatePma,
  clearStatePmaPaging,
  createPma,
  deletePma,
  deletePmaEmployee,
  exportPmaCsv,
  getPmaDetail,
  getPmaList,
  getPmaPaging,
  updatePma,
} from '@domain/redux/e-plantation/pma/actions'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  deleteStatusEmployee: makeResponse<any, ErrorType>(),
  pmaDetail: makeResponse<PmaDetailType, ErrorType>(),
  pmaPaging: makeResponse<PmaPaging, ErrorType>(),
  pmaList: makeResponse<PmaType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type PmaState = typeof initialState

export const pmaSlice = createSlice({
  name: 'pmaSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE PMA
      .addCase(createPma.pending, createPending('createStatus'))
      .addCase(createPma.fulfilled, createFulfilled('createStatus'))
      .addCase(createPma.rejected, createRejected('createStatus'))
      .addCase(clearStateCreatePma, createResetState('createStatus'))

      // UPDATE PMA
      .addCase(updatePma.pending, createPending('updateStatus'))
      .addCase(updatePma.fulfilled, createFulfilled('updateStatus'))
      .addCase(updatePma.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdatePma, createResetState('updateStatus'))

      // DELETE PMA
      .addCase(deletePma.pending, createPending('deleteStatus'))
      .addCase(deletePma.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deletePma.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeletePma, createResetState('deleteStatus'))

      // DELETE PMA EMPLOYEE
      .addCase(deletePmaEmployee.pending, createPending('deleteStatusEmployee'))
      .addCase(deletePmaEmployee.fulfilled, createFulfilled('deleteStatusEmployee'))
      .addCase(deletePmaEmployee.rejected, createRejected('deleteStatusEmployee'))
      .addCase(clearStateDeletePmaEmployee, createResetState('deleteStatusEmployee'))
      // GET PMA DETAIL
      .addCase(getPmaDetail.pending, createPending('pmaDetail'))
      .addCase(getPmaDetail.fulfilled, createFulfilled('pmaDetail'))
      .addCase(getPmaDetail.rejected, createRejected('pmaDetail'))

      // GET PMA PAGING
      .addCase(getPmaPaging.pending, createPending('pmaPaging'))
      .addCase(getPmaPaging.fulfilled, createFulfilled('pmaPaging'))
      .addCase(getPmaPaging.rejected, createRejected('pmaPaging'))
      .addCase(clearStatePmaPaging, createResetState('pmaPaging'))


      // GET PMA LIST
      .addCase(getPmaList.pending, createPending('pmaList'))
      .addCase(getPmaList.fulfilled, createFulfilled('pmaList'))
      .addCase(getPmaList.rejected, createRejected('pmaList'))

      // EXPORT STATUS
      .addCase(exportPmaCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportPmaCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportPmaCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportPmaCsv, createResetState('exportCsvStatus'))
  }
})