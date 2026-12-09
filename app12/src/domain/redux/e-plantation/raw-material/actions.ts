import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  RawMaterialExportCsvParam,
  RawMaterialFormData,
  RawMaterialPagingParams, RawMaterialUsedFormData,
  RawMaterialListParams,
} from '@app/model/RawMaterial'
import {
  CREATE_RAWMATERIAL_CLEAR_STATE,
  CREATE_RAWMATERIAL_REQUEST,
  DELETE_RAWMATERIAL_CLEAR_STATE,
  DELETE_RAWMATERIAL_REQUEST,
  EXPORT_RAW_MATERIAL_CLEAR_STATE,
  EXPORT_RAW_MATERIAL_REQUEST,
  GET_RAWMATERIAL_DETAIL_REQUEST,
  GET_RAWMATERIAL_PAGING_REQUEST,
  GET_RAWMATERIAL_LIST_REQUEST,
  UPDATE_RAWMATERIAL_CLEAR_STATE,
  UPDATE_RAWMATERIAL_REQUEST,
  USED_STOCK_REQUEST, USED_STOCK_REQUEST_CLEAR_STATE
} from '@domain/redux/e-plantation/raw-material/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'
import { RawMaterial } from '@domain/services/e-plantation/raw-material/RawMaterial'

type CreateRawMaterialReturnType = ReturnType<System['ePlantation']['rawMaterial']['create']>
export const createRawMaterial = actionThunk<CreateRawMaterialReturnType, CreateFormType<RawMaterialFormData>>(CREATE_RAWMATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.create
})

export const clearStateCreateRawMaterial = createAction(CREATE_RAWMATERIAL_CLEAR_STATE)

export const updateRawMaterial = actionThunk<ReturnType<System['ePlantation']['rawMaterial']['update']>, UpdateFormType<RawMaterialFormData>>(UPDATE_RAWMATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.update
})

export const clearStateUpdateRawMaterial = createAction(UPDATE_RAWMATERIAL_CLEAR_STATE)

export const deleteRawMaterial = actionThunk<ReturnType<System['ePlantation']['rawMaterial']['delete']>, DeleteFormType>(DELETE_RAWMATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.delete
})

export const clearStateDeleteRawMaterial = createAction(DELETE_RAWMATERIAL_CLEAR_STATE)

export const getRawMaterialDetail = actionThunk<ReturnType<System['ePlantation']['rawMaterial']['detail']>, DetailFormType>(GET_RAWMATERIAL_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.detail
})

export const getRawMaterialPaging = actionThunk<ReturnType<System['ePlantation']['rawMaterial']['paging']>, RawMaterialPagingParams>(GET_RAWMATERIAL_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.paging
})

export const getRawMaterialList = actionThunk<ReturnType<System['ePlantation']['rawMaterial']['list']>, RawMaterialListParams>(GET_RAWMATERIAL_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.list
})

export const exportRawMaterialCsv = actionThunk<ReturnType<RawMaterial['exportCsv']>, RawMaterialExportCsvParam>(EXPORT_RAW_MATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.exportCsv
})

export const clearStateExportRawMaterialCsv = createAction(EXPORT_RAW_MATERIAL_CLEAR_STATE)

export const usedStockRawMaterial = actionThunk<ReturnType<RawMaterial['usedStock']>, RawMaterialUsedFormData>(USED_STOCK_REQUEST, {
  requestFn: System.instance.ePlantation.rawMaterial.usedStock
})

export const clearStateUsedStockRawMaterial = createAction(USED_STOCK_REQUEST_CLEAR_STATE)