import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'

import {
  createNorma,
  clearStateCreateNorma,
  detailNorma,
  itemDetailNorma,
  updateItemNorma,
  clearStateUpdateItemNorma,
  publish,
  lock,
  createRkt,
  clearStateCreateRkt,
  updateRkt,
  clearStateUpdateRkt,
  deleteRkt,
  clearStateDeleteRkt,
  getdetailRkt,
  getRktPaging,
  exportRktCsv,
  clearStateExportRktCsv,
  getSummaryRkt,
  approveRkt, clearStateApproveRkt,
  rejectRkt, clearStateRejectRkt,
  clearStateNormDetail,
  clearStateRktDetail,
  clearStatePublish,
} from '@domain/redux/e-plantation/rkt/actions'


import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'
import { NormItemDetailType, NormType, RktFormNormaDetailType, RktPaging, RktSummaryType, RktTypeAll, RktDetail, RktNormDetail } from '@app/model/Rkt'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  createNormStatus: makeResponse<any, ErrorType>(),
  detailNormaStatus: makeResponse<RktNormDetail, ErrorType>(),
  itemDetailNormaStatus: makeResponse<NormItemDetailType[], ErrorType>(),
  updateItemNormaStatus: makeResponse<any, ErrorType>(),
  publishStatus: makeResponse<any, ErrorType>(),
  lockStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  getSummaryRktStatus: makeResponse<RktSummaryType, ErrorType>(),
  getdetailRktStatus: makeResponse<RktDetail, ErrorType>(),
  getRktPagingStatus: makeResponse<RktPaging, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  approvedRktStatus: makeResponse<any, HTTPErrorType>(),
  rejectRktStatus: makeResponse<any, HTTPErrorType>()
}

export type RktState = typeof initialState

export const rktSlice = createSlice({
  name: 'rktSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE RktNorma
      .addCase(createNorma.pending, createPending('createNormStatus'))
      .addCase(createNorma.fulfilled, createFulfilled('createNormStatus'))
      .addCase(createNorma.rejected, createRejected('createNormStatus'))
      .addCase(clearStateCreateNorma, createResetState('createNormStatus'))

      // CREATE RKT
      .addCase(createRkt.pending, createPending('createStatus'))
      .addCase(createRkt.fulfilled, createFulfilled('createStatus'))
      .addCase(createRkt.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateRkt, createResetState('createStatus'))

      // NORMA DETAIL
      .addCase(detailNorma.pending, createPending('detailNormaStatus'))
      .addCase(detailNorma.fulfilled, createFulfilled('detailNormaStatus'))
      .addCase(detailNorma.rejected, createRejected('detailNormaStatus'))
      .addCase(clearStateNormDetail, createResetState('detailNormaStatus'))

      // ITEM NORMA DETAIL
      .addCase(itemDetailNorma.pending, createPending('itemDetailNormaStatus'))
      .addCase(itemDetailNorma.fulfilled, createFulfilled('itemDetailNormaStatus'))
      .addCase(itemDetailNorma.rejected, createRejected('itemDetailNormaStatus'))

      // UPDATE ITEM NORMA
      .addCase(updateItemNorma.pending, createPending('updateItemNormaStatus'))
      .addCase(updateItemNorma.fulfilled, createFulfilled('updateItemNormaStatus'))
      .addCase(updateItemNorma.rejected, createRejected('updateItemNormaStatus'))
      .addCase(clearStateUpdateItemNorma, createResetState('updateItemNormaStatus'))

      // UPDATE RKT
      .addCase(updateRkt.pending, createPending('updateStatus'))
      .addCase(updateRkt.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateRkt.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateRkt, createResetState('updateStatus'))

      // Publich RKT
      .addCase(publish.pending, createPending('publishStatus'))
      .addCase(publish.fulfilled, createFulfilled('publishStatus'))
      .addCase(publish.rejected, createRejected('publishStatus'))
      .addCase(clearStatePublish, createResetState('publishStatus'))

      // LOCK RKT
      .addCase(lock.pending, createPending('lockStatus'))
      .addCase(lock.fulfilled, createFulfilled('lockStatus'))
      .addCase(lock.rejected, createRejected('lockStatus'))

      // DELETE RKT
      .addCase(deleteRkt.pending, createPending('deleteStatus'))
      .addCase(deleteRkt.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteRkt.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteRkt, createResetState('deleteStatus'))

      // GET RKT DETAIL
      .addCase(getdetailRkt.pending, createPending('getdetailRktStatus'))
      .addCase(getdetailRkt.fulfilled, createFulfilled('getdetailRktStatus'))
      .addCase(getdetailRkt.rejected, createRejected('getdetailRktStatus'))
      .addCase(clearStateRktDetail, createResetState('getdetailRktStatus'))

      // GET RKT SUMMARY
      .addCase(getSummaryRkt.pending, createPending('getSummaryRktStatus'))
      .addCase(getSummaryRkt.fulfilled, createFulfilled('getSummaryRktStatus'))
      .addCase(getSummaryRkt.rejected, createRejected('getSummaryRktStatus'))

      // GET RKHTakeCare PAGING
      .addCase(getRktPaging.pending, createPending('getRktPagingStatus'))
      .addCase(getRktPaging.fulfilled, createFulfilled('getRktPagingStatus'))
      .addCase(getRktPaging.rejected, createRejected('getRktPagingStatus'))

      // EXPORT RKHTakeCare STATUS
      .addCase(exportRktCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportRktCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportRktCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportRktCsv, createResetState('exportCsvStatus'))

      // Approve RKT
      .addCase(approveRkt.pending, createPending('approvedRktStatus'))
      .addCase(approveRkt.fulfilled, createFulfilled('approvedRktStatus'))
      .addCase(approveRkt.rejected, createRejected('approvedRktStatus'))
      .addCase(clearStateApproveRkt, createResetState('approvedRktStatus'))

      // Reject RKT
      .addCase(rejectRkt.pending, createPending('rejectRktStatus'))
      .addCase(rejectRkt.fulfilled, createFulfilled('rejectRktStatus'))
      .addCase(rejectRkt.rejected, createRejected('rejectRktStatus'))
      .addCase(clearStateRejectRkt, createResetState('rejectRktStatus'))
  }
})