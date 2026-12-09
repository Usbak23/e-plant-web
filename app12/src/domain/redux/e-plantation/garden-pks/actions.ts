import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { GardenPKSFormData, GardenPKSPagingParams, GardenPKSListParams, GardenPKSFormDataUpload, GardenPKSExportParams } from '@app/model/GardenPKS'
import {
  CREATE_GARDENPKS_CLEAR_STATE,
  CREATE_GARDENPKS_REQUEST,
  GET_GARDENPKS_PAGING_REQUEST,
  UPDATE_GARDENPKS_CLEAR_STATE,
  DELETE_GARDENPKS_REQUEST,
  UPDATE_GARDENPKS_REQUEST,
  DELETE_GARDENPKS_CLEAR_STATE,
  GET_GARDENPKS_DETAIL_REQUEST,
  GET_GARDENPKS_LIST_REQUEST,
  UPLOAD_GARDENPKS_CLEAR_STATE,
  UPLOAD_GARDENPKS_REQUEST,
  EXPORT_GARDENPKS_CLEAR_STATE,
  EXPORT_GARDENPKS_REQUEST
} from '@domain/redux/e-plantation/garden-pks/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateGardenpksReturnType = ReturnType<System['ePlantation']['gardenPKS']['create']>
export const createGardenpks = actionThunk<CreateGardenpksReturnType, CreateFormType<GardenPKSFormData>>(CREATE_GARDENPKS_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.create
})

export const clearStateCreateGardenpks = createAction(CREATE_GARDENPKS_CLEAR_STATE)

export const updateGardenpks = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['update']>, UpdateFormType<GardenPKSFormData>>(UPDATE_GARDENPKS_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.update
})

export const clearStateUpdateGardenpks = createAction(UPDATE_GARDENPKS_CLEAR_STATE)

export const uploadGardenpks = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['upload']>, CreateFormType<GardenPKSFormDataUpload>>(UPLOAD_GARDENPKS_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.uploadGardenPKS
})

export const clearStateUploadGardenpks = createAction(UPLOAD_GARDENPKS_CLEAR_STATE)

export const deleteGardenpks = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['delete']>, DeleteFormType>(DELETE_GARDENPKS_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.delete
})

export const clearStateDeleteGardenpks = createAction(DELETE_GARDENPKS_CLEAR_STATE)

export const getGardenpksDetail = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['detail']>, DetailFormType>(GET_GARDENPKS_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.detail
})

export const getGardenpksPaging = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['paging']>, GardenPKSPagingParams>(GET_GARDENPKS_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.paging
})

export const getGardenpksList = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['list']>, GardenPKSListParams>(GET_GARDENPKS_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.list
})

export const exportGardenPKSsXls = actionThunk<ReturnType<System['ePlantation']['gardenPKS']['exportXls']>, GardenPKSExportParams>(EXPORT_GARDENPKS_REQUEST, {
  requestFn: System.instance.ePlantation.gardenPKS.exportXls
})

export const clearStateExportGardenPKSsXls = createAction(EXPORT_GARDENPKS_CLEAR_STATE)