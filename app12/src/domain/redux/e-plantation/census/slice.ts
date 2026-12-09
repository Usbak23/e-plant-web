import { CensusPaging, CensusType } from '@app/model/Census'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateCensus,
  clearStateDeleteCensus, clearStateExportCensussCsv,
  clearStateUpdateCensus,
  createCensus,
  deleteCensus,
  exportCensussCsv,
  getCensusDetail,
  getCensusPaging,
  updateCensus
} from '@domain/redux/e-plantation/census/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, HTTPErrorType>(),
  updateStatus: makeResponse<any, HTTPErrorType>(),
  deleteStatus: makeResponse<any, HTTPErrorType>(),
  censusDetail: makeResponse<CensusType, HTTPErrorType>(),
  censusesPaging: makeResponse<CensusPaging, HTTPErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type CensusState = typeof initialState

export const censusSlice = createSlice({
  name: 'censusSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE CENSUS
      .addCase(createCensus.pending, createPending('createStatus'))
      .addCase(createCensus.fulfilled, createFulfilled('createStatus'))
      .addCase(createCensus.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateCensus, createResetState('createStatus'))

      // UPDATE CENSUS
      .addCase(updateCensus.pending, createPending('updateStatus'))
      .addCase(updateCensus.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateCensus.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateCensus, createResetState('updateStatus'))

      // DELETE CENSUS
      .addCase(deleteCensus.pending, createPending('deleteStatus'))
      .addCase(deleteCensus.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteCensus.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteCensus, createResetState('deleteStatus'))

      // GET CENSUS DETAIL
      .addCase(getCensusDetail.pending, createPending('censusDetail'))
      .addCase(getCensusDetail.fulfilled, createFulfilled('censusDetail'))
      .addCase(getCensusDetail.rejected, createRejected('censusDetail'))

      // GET CENSUS PAGING
      .addCase(getCensusPaging.pending, createPending('censusesPaging'))
      .addCase(getCensusPaging.fulfilled, createFulfilled('censusesPaging'))
      .addCase(getCensusPaging.rejected, createRejected('censusesPaging'))

      // EXPORT STATUS
      .addCase(exportCensussCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportCensussCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportCensussCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportCensussCsv, createResetState('exportCsvStatus'))
  }
})