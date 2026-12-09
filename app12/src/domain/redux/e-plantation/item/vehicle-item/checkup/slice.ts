import {createSlice} from '@reduxjs/toolkit'
import {createFulfilled, createPending, createRejected, makeResponse} from '@domain/redux/utils/state'
import {createResetState} from '@domain/redux/utils/action'
import {
  getItemCheckupPaging,
  updateItemCheckup,
  clearStateUpdateItemCheckup,
  createItemCheckup,
  clearStateCreateItemCheckup,
  deleteItemCheckup,
  clearStateDeleteItemCheckup,
  getItemCheckupDetail,
  exportCheckup,
  clearStateExportCheckup,
} from '@domain/redux/e-plantation/item/vehicle-item/checkup/actions'

import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
// import {ItemCheckupPaging, ItemCheckupType} from '@app/model/CheckupItem'
import {ItemCheckupPaging, ItemCheckupType} from '@app/model/ItemCheckup'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  itemCheckupPaging: makeResponse<ItemCheckupPaging, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  itemCheckupDetail: makeResponse<ItemCheckupType, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export const itemCheckup = createSlice({
  name: 'itemCheckup',
  initialState: initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(createItemCheckup.pending, createPending('createStatus'))
      .addCase(createItemCheckup.fulfilled, createFulfilled('createStatus'))
      .addCase(createItemCheckup.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateItemCheckup, createResetState('createStatus'))

      // GET ITEM CHECKUP PAGING
      .addCase(getItemCheckupPaging.pending, createPending('itemCheckupPaging'))
      .addCase(getItemCheckupPaging.fulfilled, createFulfilled('itemCheckupPaging'))
      .addCase(getItemCheckupPaging.rejected, createRejected('itemCheckupPaging'))

      // UPDATE ITEM CHECKUP
      .addCase(updateItemCheckup.pending, createPending('updateStatus'))
      .addCase(updateItemCheckup.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateItemCheckup.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateItemCheckup, createResetState('updateStatus'))

      // DELETE ITEM CHECK UP
      .addCase(deleteItemCheckup.pending, createPending('deleteStatus'))
      .addCase(deleteItemCheckup.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteItemCheckup.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteItemCheckup, createResetState('deleteStatus'))

      // GET ITEM CHECKUP DETAIL
      .addCase(getItemCheckupDetail.pending, createPending('itemCheckupDetail'))
      .addCase(getItemCheckupDetail.fulfilled, createFulfilled('itemCheckupDetail'))
      .addCase(getItemCheckupDetail.rejected, createRejected('itemCheckupDetail'))

      // EXPORT STATUS
      .addCase(exportCheckup.pending, createPending('exportCsvStatus'))
      .addCase(exportCheckup.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportCheckup.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportCheckup, createResetState('exportCsvStatus'))

  }
})