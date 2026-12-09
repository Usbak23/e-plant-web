import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  createCategoryItem,
  clearStateCreateCategoryItem,
  updateCategoryItem,
  clearStateUpdateCategoryItem,
  deleteCategoryItem,
  clearStateDeleteCategoryItem,
  getCategoryItemDetail,
  getCategoryItemPaging,
  getCategoryItemList,
  exportCategoriesItemCsv,
  clearStateExportCategoriesItemCsv,
  clearStateGetCategoryItemList,
  downloadTemplateCategoryItem,
  importCategoryItem,
  clearStateImportCategoryItem
} from '@domain/redux/e-plantation/category-item/actions'

import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'
import { CategoryItemPaging, CategoryItemType } from '@app/model/CategoryItem'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  categoryItemDetail: makeResponse<CategoryItemType, ErrorType>(),
  categoryItemPaging: makeResponse<CategoryItemPaging, ErrorType>(),
  categoryItemList: makeResponse<CategoryItemType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  downloadTemplateStatus: makeResponse<any, HTTPErrorType>(),
  importStatus: makeResponse<any, ErrorType>()
}

export type CategoryItemState = typeof initialState

export const categoryItemSlice = createSlice({
  name: 'categoryItemSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE CATEGORY ITEM
      .addCase(createCategoryItem.pending, createPending('createStatus'))
      .addCase(createCategoryItem.fulfilled, createFulfilled('createStatus'))
      .addCase(createCategoryItem.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateCategoryItem, createResetState('createStatus'))

      // UPDATE CATEGORY ITEM
      .addCase(updateCategoryItem.pending, createPending('updateStatus'))
      .addCase(updateCategoryItem.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateCategoryItem.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateCategoryItem, createResetState('updateStatus'))

      // DELETE CATEGORY ITEM
      .addCase(deleteCategoryItem.pending, createPending('deleteStatus'))
      .addCase(deleteCategoryItem.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteCategoryItem.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteCategoryItem, createResetState('deleteStatus'))

      // GET CATEGORY ITEM DETAIL
      .addCase(getCategoryItemDetail.pending, createPending('categoryItemDetail'))
      .addCase(getCategoryItemDetail.fulfilled, createFulfilled('categoryItemDetail'))
      .addCase(getCategoryItemDetail.rejected, createRejected('categoryItemDetail'))

      // GET CATEGORY ITEM PAGING
      .addCase(getCategoryItemPaging.pending, createPending('categoryItemPaging'))
      .addCase(getCategoryItemPaging.fulfilled, createFulfilled('categoryItemPaging'))
      .addCase(getCategoryItemPaging.rejected, createRejected('categoryItemPaging'))

      // GET CATEGORY ITEM LIST
      .addCase(getCategoryItemList.pending, createPending('categoryItemList'))
      .addCase(getCategoryItemList.fulfilled, createFulfilled('categoryItemList'))
      .addCase(getCategoryItemList.rejected, createRejected('categoryItemList'))
      .addCase(clearStateGetCategoryItemList, createResetState('categoryItemList'))
      // EXPORT STATUS
      .addCase(exportCategoriesItemCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportCategoriesItemCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportCategoriesItemCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportCategoriesItemCsv, createResetState('exportCsvStatus'))

      // DOWNLOAD TEMPLATE
      .addCase(downloadTemplateCategoryItem.pending, createPending('downloadTemplateStatus'))
      .addCase(downloadTemplateCategoryItem.fulfilled, createFulfilled('downloadTemplateStatus'))
      .addCase(downloadTemplateCategoryItem.rejected, createRejected('downloadTemplateStatus'))

      // IMPORT
      .addCase(importCategoryItem.pending, createPending('importStatus'))
      .addCase(importCategoryItem.fulfilled, createFulfilled('importStatus'))
      .addCase(importCategoryItem.rejected, createRejected('importStatus'))
      .addCase(clearStateImportCategoryItem, createResetState('importStatus'))
  }
})