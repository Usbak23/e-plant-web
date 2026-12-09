import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
import {
  createMasterItem,
  clearStateCreateMasterItem,
  updateMasterItem,
  clearStateUpdateMasterItem,
  deleteMasterItem,
  clearStateDeleteMasterItem,
  getMasterItemDetail,
  getMasterItemPaging,
  exportMasterItemCsv,
  clearStateExportMasterItemCsv,
  getMasterItemList,
  downloadTemplateMasterItem,
  clearStateDownloadTemplateMasterItem,
  importMasterItem,
  clearStateImportMasterItem
} from '@domain/redux/e-plantation/master-item/actions'

import {createResetState} from '@domain/redux/utils/action'
import {createFulfilled, createPending, createRejected, makeResponse} from '@domain/redux/utils/state'
import {createSlice} from '@reduxjs/toolkit'
import {MasterItemPaging, MasterItemType, MasterItemList} from '@app/model/MasterItem'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  masterItemDetail: makeResponse<MasterItemType, ErrorType>(),
  masterItemPaging: makeResponse<MasterItemPaging, ErrorType>(),
  masterItemList: makeResponse<MasterItemType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  downloadTemplateStatus: makeResponse<any, HTTPErrorType>(),
  importStatus: makeResponse<any, HTTPErrorType>(),
}

export type MasterItemState = typeof initialState

export const masterItemSlice = createSlice({
  name: 'masterItemSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE MASTER ITEM
      .addCase(createMasterItem.pending, createPending('createStatus'))
      .addCase(createMasterItem.fulfilled, createFulfilled('createStatus'))
      .addCase(createMasterItem.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateMasterItem, createResetState('createStatus'))

      // UPDATE MASTER ITEM
      .addCase(updateMasterItem.pending, createPending('updateStatus'))
      .addCase(updateMasterItem.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateMasterItem.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateMasterItem, createResetState('updateStatus'))

      // DELETE MASTER ITEM
      .addCase(deleteMasterItem.pending, createPending('deleteStatus'))
      .addCase(deleteMasterItem.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteMasterItem.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteMasterItem, createResetState('deleteStatus'))

      // GET MASTER ITEM DETAIL
      .addCase(getMasterItemDetail.pending, createPending('masterItemDetail'))
      .addCase(getMasterItemDetail.fulfilled, createFulfilled('masterItemDetail'))
      .addCase(getMasterItemDetail.rejected, createRejected('masterItemDetail'))

      // GET MASTER ITEM PAGING
      .addCase(getMasterItemPaging.pending, createPending('masterItemPaging'))
      .addCase(getMasterItemPaging.fulfilled, createFulfilled('masterItemPaging'))
      .addCase(getMasterItemPaging.rejected, createRejected('masterItemPaging'))

      // GET MASTER ITEM LIST
      .addCase(getMasterItemList.pending, createPending('masterItemList'))
      .addCase(getMasterItemList.fulfilled, createFulfilled('masterItemList'))
      .addCase(getMasterItemList.rejected, createRejected('masterItemList'))


      // EXPORT STATUS
      .addCase(exportMasterItemCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportMasterItemCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportMasterItemCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportMasterItemCsv, createResetState('exportCsvStatus'))

      // DOWNLOAD TEMPLATE STATUS
      .addCase(downloadTemplateMasterItem.pending, createPending('downloadTemplateStatus'))
      .addCase(downloadTemplateMasterItem.fulfilled, createFulfilled('downloadTemplateStatus'))
      .addCase(downloadTemplateMasterItem.rejected, createRejected('downloadTemplateStatus'))
      .addCase(clearStateDownloadTemplateMasterItem, createResetState('downloadTemplateStatus'))

      // IMPORT STATUS
      .addCase(importMasterItem.pending, createPending('importStatus'))
      .addCase(importMasterItem.fulfilled, createFulfilled('importStatus'))
      .addCase(importMasterItem.rejected, createRejected('importStatus'))
      .addCase(clearStateImportMasterItem, createResetState('importStatus'))

  }
})