import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  createItem,
  clearStateCreateItem,
  updateItem,
  clearStateUpdateItem,
  deleteItem,
  clearStateDeleteItem,
  getItemDetail,
  getItemPaging,
  getItemList,
  exportItemCsv,
  clearStateExportItemCsv,
  downloadTemplateItem,
  clearStateDownloadTemplateItem,
  importItem,
  clearStateImportItem
} from '@domain/redux/e-plantation/item/actions'

import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

import { ItemPaging, ItemType } from '@app/model/Item'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  itemDetail: makeResponse<ItemType, ErrorType>(),
  itemPaging: makeResponse<ItemPaging, ErrorType>(),
  itemList: makeResponse<ItemType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  downloadTemplateStatus: makeResponse<any, HTTPErrorType>(),
  importStatus: makeResponse<any, HTTPErrorType>()
}

export type ItemState = typeof initialState

export const itemSlice = createSlice({
  name: 'itemSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE ITEM
      .addCase(createItem.pending, createPending('createStatus'))
      .addCase(createItem.fulfilled, createFulfilled('createStatus'))
      .addCase(createItem.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateItem, createResetState('createStatus'))

      // UPDATE ITEM
      .addCase(updateItem.pending, createPending('updateStatus'))
      .addCase(updateItem.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateItem.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateItem, createResetState('updateStatus'))

      // DELETE ITEM
      .addCase(deleteItem.pending, createPending('deleteStatus'))
      .addCase(deleteItem.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteItem.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteItem, createResetState('deleteStatus'))

      // GET ITEM DETAIL
      .addCase(getItemDetail.pending, createPending('itemDetail'))
      .addCase(getItemDetail.fulfilled, createFulfilled('itemDetail'))
      .addCase(getItemDetail.rejected, createRejected('itemDetail'))

      // GET ITEM PAGING
      .addCase(getItemPaging.pending, createPending('itemPaging'))
      .addCase(getItemPaging.fulfilled, createFulfilled('itemPaging'))
      .addCase(getItemPaging.rejected, createRejected('itemPaging'))

      // GET ITEM LIST
      .addCase(getItemList.pending, createPending('itemList'))
      .addCase(getItemList.fulfilled, createFulfilled('itemList'))
      .addCase(getItemList.rejected, createRejected('itemList'))

      // EXPORT STATUS
      .addCase(exportItemCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportItemCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportItemCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportItemCsv, createResetState('exportCsvStatus'))

      // DOWNLOAD TEMPLATE
      .addCase(downloadTemplateItem.pending, createPending('downloadTemplateStatus'))
      .addCase(downloadTemplateItem.fulfilled, createFulfilled('downloadTemplateStatus'))
      .addCase(downloadTemplateItem.rejected, createRejected('downloadTemplateStatus'))
      .addCase(clearStateDownloadTemplateItem, createResetState('downloadTemplateStatus'))

      // IMPORT
      .addCase(importItem.pending, createPending('importStatus'))
      .addCase(importItem.fulfilled, createFulfilled('importStatus'))
      .addCase(importItem.rejected, createRejected('importStatus'))
      .addCase(clearStateImportItem, createResetState('importStatus'))
  }
})