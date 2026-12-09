import { TaxationListType, TaxationPaging, TaxationRealizationType, TaxationType } from "@app/model/Taxation"
import { ErrorType, HTTPErrorType } from "@app/model/ResponseType"
import {
  clearStateCreateTaxation,
  clearStateDeleteTaxation,
  clearStateUpdateTaxation,
  createTaxation,
  deleteTaxation,
  getTaxationDetail,
  getTaxationPaging,
  updateTaxation,
  getTaxationList,
  exportTaxationCsv,
  clearStateExportTaxationCsv,
  getRealization,
  clearStateRealization,
  clearStateDeleteTaxationDetail,
  clearStateGetTaxationPaging
} from '@domain/redux/e-plantation/taxation/actions'
import { createResetState } from "@domain/redux/utils/action"
import { createFulfilled, createPending, createRejected, makeResponse } from "@domain/redux/utils/state"
import { createSlice } from "@reduxjs/toolkit"

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  taxationDetail: makeResponse<TaxationListType, ErrorType>(),
  taxationsPaging: makeResponse<TaxationPaging, ErrorType>(),
  taxationsList: makeResponse<TaxationType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  realizationHa: makeResponse<TaxationRealizationType, ErrorType>(),
}

export type TaxationState = typeof initialState

export const taxationSlice = createSlice({
  name: 'taxationSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE TAXATION
      .addCase(createTaxation.pending, createPending('createStatus'))
      .addCase(createTaxation.fulfilled, createFulfilled('createStatus'))
      .addCase(createTaxation.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateTaxation, createResetState('createStatus'))

      // UPDATE TAXATION
      .addCase(updateTaxation.pending, createPending('updateStatus'))
      .addCase(updateTaxation.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateTaxation.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateTaxation, createResetState('updateStatus'))

      // DELETE TAXATION
      .addCase(deleteTaxation.pending, createPending('deleteStatus'))
      .addCase(deleteTaxation.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteTaxation.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteTaxation, createResetState('deleteStatus'))

      // GET TAXATION DETAIL
      .addCase(getTaxationDetail.pending, createPending('taxationDetail'))
      .addCase(getTaxationDetail.fulfilled, createFulfilled('taxationDetail'))
      .addCase(getTaxationDetail.rejected, createRejected('taxationDetail'))
      .addCase(clearStateDeleteTaxationDetail, createResetState('taxationDetail'))

      // GET TAXATION PAGING
      .addCase(getTaxationPaging.pending, createPending('taxationsPaging'))
      .addCase(getTaxationPaging.fulfilled, createFulfilled('taxationsPaging'))
      .addCase(getTaxationPaging.rejected, createRejected('taxationsPaging'))
      .addCase(clearStateGetTaxationPaging, createResetState('taxationsPaging'))
      // GET TAXATION LIST 
      .addCase(getTaxationList.pending, createPending('taxationsList'))
      .addCase(getTaxationList.fulfilled, createFulfilled('taxationsList'))
      .addCase(getTaxationList.rejected, createRejected('taxationsList'))

      // EXPORT TAXATION
      .addCase(exportTaxationCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportTaxationCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportTaxationCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportTaxationCsv, createResetState('exportCsvStatus'))

      // GET REALIZATION HA
      .addCase(getRealization.pending, createPending('realizationHa'))
      .addCase(getRealization.fulfilled, createFulfilled('realizationHa'))
      .addCase(getRealization.rejected, createRejected('realizationHa'))
  }
})
