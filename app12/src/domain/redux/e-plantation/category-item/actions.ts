import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  CategoryItemFormData,
  CategoryItemListParams,
  CategoryItemPagingParams,
  CategoryItemExportParams
} from '@app/model/CategoryItem'
import {
  UPDATE_CATEGORY_ITEM_REQUEST,
  UPDATE_CATEGORY_ITEM_CLEAR_STATE,
  CREATE_CATEGORY_ITEM_CLEAR_STATE,
  DELETE_CATEGORY_ITEM_REQUEST,
  CREATE_CATEGORY_ITEM_REQUEST,
  DELETE_CATEGORY_ITEM_CLEAR_STATE,
  GET_CATEGORY_ITEM_DETAIL_REQUEST,
  GET_CATEGORY_ITEM_LIST_REQUEST,
  GET_CATEGORY_ITEM_PAGING_REQUEST,
  EXPORT_CATEGORIES_ITEM_REQUEST,
  EXPORT_CATEGORIES_ITEM_CLEAR_STATE,
  GET_CATEGORY_ITEM_LIST_CLEAR_STATE_REQUEST_STATE,
  DOWNLOAD_TEMPLATE_CATEGORY_ITEM_REQUEST,
  IMPORT_CATEGORY_ITEM_REQUEST,
  IMPORT_CATEGORY_ITEM_CLEAR_STATE,
} from "@domain/redux/e-plantation/category-item/constants"
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createCategoryItem = actionThunk<ReturnType<System['ePlantation']['categoryItem']['create']>, CreateFormType<CategoryItemFormData>>(CREATE_CATEGORY_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.create
})

export const clearStateCreateCategoryItem = createAction(CREATE_CATEGORY_ITEM_CLEAR_STATE)

export const updateCategoryItem = actionThunk<ReturnType<System['ePlantation']['categoryItem']['update']>, UpdateFormType<CategoryItemFormData>>(UPDATE_CATEGORY_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.update
})

export const clearStateUpdateCategoryItem = createAction(UPDATE_CATEGORY_ITEM_CLEAR_STATE)

export const deleteCategoryItem = actionThunk<ReturnType<System['ePlantation']['categoryItem']['delete']>, DeleteFormType>(DELETE_CATEGORY_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.delete
})

export const clearStateDeleteCategoryItem = createAction(DELETE_CATEGORY_ITEM_CLEAR_STATE)

export const getCategoryItemDetail = actionThunk<ReturnType<System['ePlantation']['categoryItem']['detail']>, DetailFormType>(GET_CATEGORY_ITEM_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.detail
})

export const getCategoryItemPaging = actionThunk<ReturnType<System['ePlantation']['categoryItem']['paging']>, CategoryItemPagingParams>(GET_CATEGORY_ITEM_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.paging
})

export const getCategoryItemList = actionThunk<ReturnType<System['ePlantation']['categoryItem']['list']>, CategoryItemListParams>(GET_CATEGORY_ITEM_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.list
})

export const clearStateGetCategoryItemList = createAction(GET_CATEGORY_ITEM_LIST_CLEAR_STATE_REQUEST_STATE)


export const exportCategoriesItemCsv = actionThunk<ReturnType<System['ePlantation']['categoryItem']['exportCsv']>, CategoryItemExportParams>(EXPORT_CATEGORIES_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.exportCsv
})

export const clearStateExportCategoriesItemCsv = createAction(EXPORT_CATEGORIES_ITEM_CLEAR_STATE)

export const downloadTemplateCategoryItem = actionThunk<ReturnType<System['ePlantation']['categoryItem']['downloadTemplate']>, any>(DOWNLOAD_TEMPLATE_CATEGORY_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.categoryItem.downloadTemplate
})

export const importCategoryItem = actionThunk<ReturnType<System['ePlantation']['categoryItem']['import']>, { file: File }>(IMPORT_CATEGORY_ITEM_REQUEST, {
  requestFn: (args) => System.instance.ePlantation.categoryItem.import(args.file)
})

export const clearStateImportCategoryItem = createAction(IMPORT_CATEGORY_ITEM_CLEAR_STATE)