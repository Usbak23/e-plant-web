import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  MasterItemFormData,
  MasterItemPagingParams,
  MasterItemExportParams,
  MasterItemListParams,
  MasterItemList,
} from '@app/model/MasterItem'
import {
  CREATE_MASTER_ITEM_REQUEST,
  CREATE_MASTER_ITEM_CLEAR_STATE,
  UPDATE_MASTER_ITEM_REQUEST,
  UPDATE_MASTER_ITEM_CLEAR_STATE,
  DELETE_MASTER_ITEM_REQUEST,
  DELETE_MASTER_ITEM_CLEAR_STATE,
  GET_MASTER_ITEM_DETAIL_REQUEST,
  GET_MASTER_ITEM_PAGING_REQUEST,
  GET_MASTER_ITEM_LIST_REQUEST,
  EXPORT_MASTER_ITEM_REQUEST,
  EXPORT_MASTER_ITEM_CLEAR_STATE,
  DOWNLOAD_TEMPLATE_MASTER_ITEM_REQUEST,
  DOWNLOAD_TEMPLATE_MASTER_ITEM_CLEAR_STATE,
  IMPORT_MASTER_ITEM_REQUEST,
  IMPORT_MASTER_ITEM_CLEAR_STATE,
} from '@domain/redux/e-plantation/master-item/constants'

import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createMasterItem = actionThunk<ReturnType<System['ePlantation']['masterItem']['create']>, CreateFormType<MasterItemFormData>>(CREATE_MASTER_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.create
})

export const clearStateCreateMasterItem = createAction(CREATE_MASTER_ITEM_CLEAR_STATE)

export const updateMasterItem = actionThunk<ReturnType<System['ePlantation']['masterItem']['update']>, UpdateFormType<MasterItemFormData>>(UPDATE_MASTER_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.update
})

export const clearStateUpdateMasterItem = createAction(UPDATE_MASTER_ITEM_CLEAR_STATE)

export const deleteMasterItem = actionThunk<ReturnType<System['ePlantation']['masterItem']['delete']>, DeleteFormType>(DELETE_MASTER_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.delete
})

export const clearStateDeleteMasterItem = createAction(DELETE_MASTER_ITEM_CLEAR_STATE)

export const getMasterItemDetail = actionThunk<ReturnType<System['ePlantation']['masterItem']['detail']>, DetailFormType>(GET_MASTER_ITEM_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.detail
})

export const getMasterItemList = actionThunk<ReturnType<System['ePlantation']['masterItem']['list']>, MasterItemListParams>(GET_MASTER_ITEM_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.list
})


export const getMasterItemPaging = actionThunk<ReturnType<System['ePlantation']['masterItem']['paging']>, MasterItemPagingParams>(GET_MASTER_ITEM_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.paging
})

export const exportMasterItemCsv = actionThunk<ReturnType<System['ePlantation']['masterItem']['exportCsv']>, MasterItemExportParams>(EXPORT_MASTER_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.exportCsv
})

export const clearStateExportMasterItemCsv = createAction(EXPORT_MASTER_ITEM_CLEAR_STATE)

export const downloadTemplateMasterItem = actionThunk<ReturnType<System['ePlantation']['masterItem']['downloadTemplate']>, {}>(DOWNLOAD_TEMPLATE_MASTER_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.masterItem.downloadTemplate
})

export const clearStateDownloadTemplateMasterItem = createAction(DOWNLOAD_TEMPLATE_MASTER_ITEM_CLEAR_STATE)

export const importMasterItem = actionThunk<ReturnType<System['ePlantation']['masterItem']['import']>, { file: File }>(IMPORT_MASTER_ITEM_REQUEST, {
  requestFn: (args) => System.instance.ePlantation.masterItem.import(args.file)
})

export const clearStateImportMasterItem = createAction(IMPORT_MASTER_ITEM_CLEAR_STATE)