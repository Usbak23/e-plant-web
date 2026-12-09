import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  ItemFormData,
  ItemListParams,
  ItemPagingParams,
  ItemExportParams
} from '@app/model/Item'
import {
  UPDATE_ITEM_REQUEST,
  UPDATE_ITEM_CLEAR_STATE,
  CREATE_ITEM_CLEAR_STATE,
  DELETE_ITEM_REQUEST,
  CREATE_ITEM_REQUEST,
  DELETE_ITEM_CLEAR_STATE,
  GET_ITEM_DETAIL_REQUEST,
  GET_ITEM_LIST_REQUEST,
  GET_ITEM_PAGING_REQUEST,
  EXPORT_ITEM_REQUEST,
  EXPORT_ITEM_CLEAR_STATE,
  DOWNLOAD_TEMPLATE_ITEM_REQUEST,
  DOWNLOAD_TEMPLATE_ITEM_CLEAR_STATE,
  IMPORT_ITEM_REQUEST,
  IMPORT_ITEM_CLEAR_STATE,
} from "@domain/redux/e-plantation/item/constants"
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createItem = actionThunk<ReturnType<System['ePlantation']['item']['create']>, CreateFormType<ItemFormData>>(CREATE_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.item.create
})

export const clearStateCreateItem = createAction(CREATE_ITEM_CLEAR_STATE)

export const updateItem = actionThunk<ReturnType<System['ePlantation']['item']['update']>, UpdateFormType<ItemFormData>>(UPDATE_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.item.update
})

export const clearStateUpdateItem = createAction(UPDATE_ITEM_CLEAR_STATE)

export const deleteItem = actionThunk<ReturnType<System['ePlantation']['item']['delete']>, DetailFormType>(DELETE_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.item.delete
})

export const clearStateDeleteItem = createAction(DELETE_ITEM_CLEAR_STATE)

export const getItemDetail = actionThunk<ReturnType<System['ePlantation']['item']['detail']>, DetailFormType>(GET_ITEM_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.item.detail
})

export const getItemPaging = actionThunk<ReturnType<System['ePlantation']['item']['paging']>, ItemPagingParams>(GET_ITEM_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.item.paging
})

export const getItemList = actionThunk<ReturnType<System['ePlantation']['item']['list']>, ItemListParams>(GET_ITEM_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.item.list
})

export const exportItemCsv = actionThunk<ReturnType<System['ePlantation']['item']['list']>, ItemExportParams>(EXPORT_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.item.exportCsv
})

export const clearStateExportItemCsv = createAction(EXPORT_ITEM_CLEAR_STATE)

export const downloadTemplateItem = actionThunk<ReturnType<System['ePlantation']['item']['downloadTemplate']>, void>(DOWNLOAD_TEMPLATE_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.item.downloadTemplate
})

export const clearStateDownloadTemplateItem = createAction(DOWNLOAD_TEMPLATE_ITEM_CLEAR_STATE)

export const importItem = actionThunk<ReturnType<System['ePlantation']['item']['import']>, File>(IMPORT_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.item.import
})

export const clearStateImportItem = createAction(IMPORT_ITEM_CLEAR_STATE)