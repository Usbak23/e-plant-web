import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { GardenTonnageFormData, GardenTonnagePagingParams, GardenTonnageListParams, GardenTonnageFormDataUpload, GardenTonnageExportParams } from '@app/model/GardenTonnage'
import {
  CREATE_GARDENTONNAGE_CLEAR_STATE,
  CREATE_GARDENTONNAGE_REQUEST,
  GET_GARDENTONNAGE_PAGING_REQUEST,
  UPDATE_GARDENTONNAGE_CLEAR_STATE,
  DELETE_GARDENTONNAGE_REQUEST,
  UPDATE_GARDENTONNAGE_REQUEST,
  DELETE_GARDENTONNAGE_CLEAR_STATE,
  GET_GARDENTONNAGE_DETAIL_REQUEST,
  GET_GARDENTONNAGE_LIST_REQUEST,
  UPLOAD_GARDENTONNAGE_CLEAR_STATE,
  UPLOAD_GARDENTONNAGE_REQUEST,
  EXPORT_GARDENTONNAGE_CLEAR_STATE,
  EXPORT_GARDENTONNAGE_REQUEST,
  CLEAR_GET_GARDENTONNAGE_PAGING_REQUEST,
  DOWNLOAD_TEMPLATE_GARDENTONNAGE_REQUEST,
  DOWNLOAD_TEMPLATE_GARDENTONNAGE_CLEAR_STATE
} from '@domain/redux/e-plantation/garden-tonnage/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateGardentonnageReturnType = ReturnType<System['ePlantation']['gardenTonnage']['create']>
export const createGardentonnage = actionThunk<CreateGardentonnageReturnType, CreateFormType<GardenTonnageFormData>>(CREATE_GARDENTONNAGE_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.create
})

export const clearStateCreateGardentonnage = createAction(CREATE_GARDENTONNAGE_CLEAR_STATE)

export const updateGardentonnage = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['update']>, UpdateFormType<GardenTonnageFormData>>(UPDATE_GARDENTONNAGE_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.update
})

export const clearStateUpdateGardentonnage = createAction(UPDATE_GARDENTONNAGE_CLEAR_STATE)

export const uploadGardentonnage = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['upload']>, CreateFormType<GardenTonnageFormDataUpload>>(UPLOAD_GARDENTONNAGE_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.uploadGardenTonnage
})

export const clearStateUploadGardentonnage = createAction(UPLOAD_GARDENTONNAGE_CLEAR_STATE)

export const deleteGardentonnage = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['delete']>, DeleteFormType>(DELETE_GARDENTONNAGE_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.delete
})

export const clearStateDeleteGardentonnage = createAction(DELETE_GARDENTONNAGE_CLEAR_STATE)

export const getGardentonnageDetail = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['detail']>, DetailFormType>(GET_GARDENTONNAGE_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.detail
})

export const getGardentonnagePaging = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['paging']>, GardenTonnagePagingParams>(GET_GARDENTONNAGE_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.paging
})

export const clearStateGetGardentonnagePaging = createAction(CLEAR_GET_GARDENTONNAGE_PAGING_REQUEST)

export const getGardentonnageList = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['list']>, GardenTonnageListParams>(GET_GARDENTONNAGE_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.list
})

export const exportGardenTonnagesXls = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['exportXls']>, GardenTonnageExportParams>(EXPORT_GARDENTONNAGE_REQUEST, {
  requestFn: System.instance.ePlantation.gardenTonnage.exportXls
})

export const clearStateExportGardenTonnagesXls = createAction(EXPORT_GARDENTONNAGE_CLEAR_STATE)

export const downloadGardenTonnageXls = actionThunk<ReturnType<System['ePlantation']['gardenTonnage']['downloadXls']>, any>(DOWNLOAD_TEMPLATE_GARDENTONNAGE_REQUEST, { 
  requestFn: System.instance.ePlantation.gardenTonnage?.downloadXls
})

export const clearDownloadGardenTonnageXls = createAction(DOWNLOAD_TEMPLATE_GARDENTONNAGE_CLEAR_STATE)