import {createSlice} from '@reduxjs/toolkit'
import {createFulfilled, createPending, createRejected, makeResponse} from '@domain/redux/utils/state'
import {createResetState} from '@domain/redux/utils/action'
import {
  getItemMaintenancePaging,
  updateItemMaintenance,
  clearStateUpdateItemMaintenance,
  createItemMaintenance,
  clearStateCreateItemMaintenance,
  deleteItemMaintenance,
  clearStateDeleteItemMaintenance,
  getItemMaintenanceDetail,
  exportMaintenance,
  clearStateExportMaintenance,
} from '@domain/redux/e-plantation/item/vehicle-item/maintainance/actions'
import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
import {ItemMaintenancePaging, ItemMaintenanceType} from '@app/model/Maintenance'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  itemMaintenancePaging: makeResponse<ItemMaintenancePaging, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  itemMaintenanceDetail: makeResponse<ItemMaintenanceType, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export const itemMaintenance = createSlice({
  name: 'itemMaintenance',
  initialState: initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(createItemMaintenance.pending, createPending('createStatus'))
      .addCase(createItemMaintenance.fulfilled, createFulfilled('createStatus'))
      .addCase(createItemMaintenance.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateItemMaintenance, createResetState('createStatus'))

      // GET ITEM CHECKUP PAGING
      .addCase(getItemMaintenancePaging.pending, createPending('itemMaintenancePaging'))
      .addCase(getItemMaintenancePaging.fulfilled, createFulfilled('itemMaintenancePaging'))
      .addCase(getItemMaintenancePaging.rejected, createRejected('itemMaintenancePaging'))

      // UPDATE ITEM CHECKUP
      .addCase(updateItemMaintenance.pending, createPending('updateStatus'))
      .addCase(updateItemMaintenance.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateItemMaintenance.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateItemMaintenance, createResetState('updateStatus'))

      // DELETE ITEM CHECK UP
      .addCase(deleteItemMaintenance.pending, createPending('deleteStatus'))
      .addCase(deleteItemMaintenance.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteItemMaintenance.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteItemMaintenance, createResetState('deleteStatus'))

      // GET ITEM CHECKUP DETAIL
      .addCase(getItemMaintenanceDetail.pending, createPending('itemMaintenanceDetail'))
      .addCase(getItemMaintenanceDetail.fulfilled, createFulfilled('itemMaintenanceDetail'))
      .addCase(getItemMaintenanceDetail.rejected, createRejected('itemMaintenanceDetail'))

      // EXPORT STATUS
      .addCase(exportMaintenance.pending, createPending('exportCsvStatus'))
      .addCase(exportMaintenance.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportMaintenance.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportMaintenance, createResetState('exportCsvStatus'))

  }
})