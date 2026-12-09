import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createAction, createSlice } from '@reduxjs/toolkit'
import { BkmPaging, BkmType } from '@app/model/Bkm'
import {
  clearStateCreateBkm,
  clearStateDeleteBkm,
  clearStateDeleteEmployeeBkm,
  clearStateExportBkmCsv,
  clearStateGetBkmPaging,
  clearStateUpdateBkm,
  createBkm,
  deleteBkm,
  deleteEmployeeBkm,
  exportBkmCsv,
  getBkmDetail,
  getBkmList,
  getBkmPaging,
  updateBkm
} from '@domain/redux/e-plantation/bkm/actions'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  deleteEmployeeStatus: makeResponse<any, ErrorType>(),
  bkmDetail: makeResponse<BkmType, ErrorType>(),
  bkmPaging: makeResponse<BkmPaging, ErrorType>(),
  bkmList: makeResponse<BkmType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type BkmState = typeof initialState

export const bkmSlice = createSlice({
  name: 'bkmSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE BKM
      .addCase(createBkm.pending, createPending('createStatus'))
      .addCase(createBkm.fulfilled, createFulfilled('createStatus'))
      .addCase(createBkm.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateBkm, createResetState('createStatus'))

      // UPDATE BKM
      .addCase(updateBkm.pending, createPending('updateStatus'))
      .addCase(updateBkm.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateBkm.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateBkm, createResetState('updateStatus'))

      // DELETE BKM
      .addCase(deleteBkm.pending, createPending('deleteStatus'))
      .addCase(deleteBkm.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteBkm.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteBkm, createResetState('deleteStatus'))

      // DELETE EMPLOYEE BKM
      .addCase(deleteEmployeeBkm.pending, createPending('deleteEmployeeStatus'))
      .addCase(deleteEmployeeBkm.fulfilled, createFulfilled('deleteEmployeeStatus'))
      .addCase(deleteEmployeeBkm.rejected, createRejected('deleteEmployeeStatus'))
      .addCase(clearStateDeleteEmployeeBkm, createResetState('deleteEmployeeStatus'))

      // GET BKM DETAIL
      .addCase(getBkmDetail.pending, createPending('bkmDetail'))
      .addCase(getBkmDetail.fulfilled, createFulfilled('bkmDetail'))
      .addCase(getBkmDetail.rejected, createRejected('bkmDetail'))

      // GET BKM PAGING
      .addCase(getBkmPaging.pending, createPending('bkmPaging'))
      .addCase(getBkmPaging.fulfilled, createFulfilled('bkmPaging'))
      .addCase(getBkmPaging.rejected, createRejected('bkmPaging'))
      .addCase(clearStateGetBkmPaging, createResetState('bkmPaging'))
      // GET BKM LIST
      .addCase(getBkmList.pending, createPending('bkmList'))
      .addCase(getBkmList.fulfilled, createFulfilled('bkmList'))
      .addCase(getBkmList.rejected, createRejected('bkmList'))

      // EXPORT STATUS
      .addCase(exportBkmCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportBkmCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportBkmCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportBkmCsv, createResetState('exportCsvStatus'))
  }
})